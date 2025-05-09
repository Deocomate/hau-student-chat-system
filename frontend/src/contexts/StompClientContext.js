// src/contexts/StompClientContext.js
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth } from '@/contexts/AuthContext';
import MessageSocketService from '@/services/messageSocket.service';

const WEBSOCKET_URL = process.env.NEXT_PUBLIC_WEBSOCKET_URL || 'http://localhost:8080/ws';
const RECONNECT_DELAY = 5000;
const MAX_RECONNECT_ATTEMPTS = 5;

export const StompClientContext = createContext({
    stompClient: null,
    isConnected: false,
    isConnecting: false,
    connect: async (token) => { },
    disconnect: () => { },
    // Components should get stompClient and call .subscribe/.unsubscribe directly
    // Or we can provide stable subscribe/unsubscribe helpers if needed later
});

export const useStomp = () => useContext(StompClientContext);

export const StompClientProvider = ({ children }) => {
    // Use refs for stompClient instance to avoid causing re-renders when it's set initially
    const stompClientRef = useRef(null);
    // State for connection status, which *will* cause re-renders when changed
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);

    const activeSubscriptionsRef = useRef({}); // Ref for subscriptions remains useful

    const { getAccessToken, isAuthenticated } = useAuth();
    const reconnectAttemptsRef = useRef(0);
    const reconnectTimeoutRef = useRef(null);
    const isUnmountingRef = useRef(false);
    const currentTokenRef = useRef(null); // Ref to store the token used for connection

    const clearReconnectTimeout = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }
    }, []);

    const unsubscribeAll = useCallback(() => {
        console.log('StompClientContext: Unsubscribing from all topics.');
        Object.entries(activeSubscriptionsRef.current).forEach(([topic, sub]) => {
            if (sub && typeof sub.unsubscribe === 'function') {
                try {
                    console.log(`StompClientContext: Unsubscribing from ${topic}`);
                    sub.unsubscribe();
                } catch (e) {
                    console.error(`StompClientContext: Error unsubscribing from ${topic}:`, e);
                }
            }
        });
        activeSubscriptionsRef.current = {};
    }, []);

    // Disconnect function using the ref
    const disconnect = useCallback(() => {
        console.log('StompClientContext: disconnect called.');
        clearReconnectTimeout();
        reconnectAttemptsRef.current = 0;
        setIsConnecting(false); // Stop trying to connect

        const client = stompClientRef.current; // Get client from ref
        if (client && client.active) {
            console.log('StompClientContext: Deactivating STOMP client...');
            try {
                unsubscribeAll(); // Unsubscribe topics first
                client.deactivate();
                // state update (isConnected=false) will happen in onWebSocketClose or if deactivate completes synchronously
            } catch (error) {
                console.error('StompClientContext: Error during STOMP client deactivation:', error);
                setIsConnected(false); // Force state update on error
                stompClientRef.current = null;
            }
        } else {
            console.log('StompClientContext: STOMP client not active or already null.');
            setIsConnected(false); // Ensure state is correct
            stompClientRef.current = null;
        }
    }, [clearReconnectTimeout, unsubscribeAll]);

    // Effect for component unmount cleanup
    useEffect(() => {
        isUnmountingRef.current = false;
        return () => {
            console.log('StompClientProvider: Unmounting. Cleaning up STOMP connection.');
            isUnmountingRef.current = true;
            disconnect();
            currentTokenRef.current = null; // Clear token ref on unmount
        };
    }, [disconnect]);

    // Define connectStomp logic separately, using refs where possible
    const connectStompLogic = useCallback(async (token) => {
        if (isUnmountingRef.current || !isAuthenticated) {
            console.log('StompClientContext: Connect Stomp aborted (unmounting or not authenticated).');
            setIsConnecting(false); // Ensure connecting state is reset
            return;
        }

        // Check connection status using state and ref
        if (stompClientRef.current?.active || isConnecting) {
            if (stompClientRef.current?.active) console.log('StompClientContext: Already connected.');
            if (isConnecting) console.log('StompClientContext: Connection attempt already in progress.');
            // Ensure state reflects reality if ref is active but state isn't
            if (stompClientRef.current?.active && !isConnected) setIsConnected(true);
            if (!stompClientRef.current?.active && isConnected) setIsConnected(false);
            setIsConnecting(isConnecting); // Reflect current connecting state
            return;
        }

        currentTokenRef.current = token; // Store the token being used
        setIsConnecting(true);
        setIsConnected(false); // Explicitly set disconnected while connecting
        console.log('StompClientContext: Attempting to connect to STOMP...');

        // If a client instance exists but is inactive, try to deactivate cleanly first
        if (stompClientRef.current && !stompClientRef.current.active) {
            try {
                await stompClientRef.current.deactivate();
            } catch (e) {
                console.warn("StompClientContext: Error deactivating previous inactive client", e);
            }
            stompClientRef.current = null; // Clear the ref
        }

        unsubscribeAll(); // Clear previous subscriptions before creating new client

        const newStompClient = new Client({
            webSocketFactory: () => new SockJS(WEBSOCKET_URL),
            connectHeaders: { Authorization: `Bearer ${currentTokenRef.current}` },
            debug: (str) => { /* console.log('[STOMP DEBUG]:', str); */ },
            reconnectDelay: 0, // Manual reconnect
            heartbeatIncoming: 10000,
            heartbeatOutgoing: 10000,

            onConnect: () => {
                if (isUnmountingRef.current) {
                    newStompClient.deactivate(); return;
                }
                console.log('StompClientContext: Connected successfully!');
                stompClientRef.current = newStompClient; // Update ref
                setIsConnected(true);
                setIsConnecting(false);
                reconnectAttemptsRef.current = 0;
                clearReconnectTimeout();
                MessageSocketService.sendHeartbeat(newStompClient);
                // Trigger re-subscription in components by isConnected=true state change
            },
            onStompError: (frame) => {
                if (isUnmountingRef.current) return;
                console.error('StompClientContext: STOMP error:', frame.headers['message'], frame.body);
                stompClientRef.current = null; // Clear ref
                setIsConnected(false);
                setIsConnecting(false);
                unsubscribeAll();
                // Try reconnecting with the same token
                handleReconnect();
            },
            onWebSocketError: (errorEvent) => {
                if (isUnmountingRef.current) return;
                console.error('StompClientContext: WebSocket error:', errorEvent);
                // Don't reset ref/state here immediately, let onWebSocketClose handle it
                // to avoid duplicate reconnect attempts.
            },
            onWebSocketClose: (closeEvent) => {
                if (isUnmountingRef.current) return;
                console.log('StompClientContext: WebSocket closed.', closeEvent.code, closeEvent.reason, closeEvent.wasClean);
                const clientWasActive = isConnected; // Check state *before* updating it
                stompClientRef.current = null; // Clear ref
                setIsConnected(false);
                setIsConnecting(false);
                unsubscribeAll();

                // Only attempt reconnect if the connection was previously established and closed unexpectedly
                // or if it failed during the initial connection phase (clientWasActive might be false)
                // and if it wasn't a manual disconnect (checked via !newStompClient.deactivating which might not be reliable here, rely on isUnmountingRef)
                if (!isUnmountingRef.current && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
                    console.log("StompClientContext: Attempting reconnect due to unexpected close.");
                    handleReconnect();
                } else if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
                    console.log("StompClientContext: Max reconnect attempts reached after close.");
                } else {
                    console.log("StompClientContext: WebSocket closed cleanly or during unmount, no reconnect.");
                }
            }
        });

        try {
            newStompClient.activate();
        } catch (error) {
            if (isUnmountingRef.current) return;
            console.error('StompClientContext: Error activating STOMP client:', error);
            setIsConnecting(false);
            stompClientRef.current = null;
            unsubscribeAll();
            handleReconnect(); // Attempt reconnect even if activation fails
        }
    }, [isAuthenticated, isConnecting, isConnected, unsubscribeAll]); // Dependencies for the logic itself

    // Stable reconnect handler using refs
    const handleReconnect = useCallback(async () => {
        if (isUnmountingRef.current || !isAuthenticated) {
            console.log('StompClientContext: Reconnect aborted (unmounting or not authenticated).');
            setIsConnecting(false);
            return;
        }

        if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
            console.log(`StompClientContext: Maximum reconnect attempts reached. Stopping.`);
            setIsConnecting(false);
            return;
        }

        clearReconnectTimeout();

        reconnectTimeoutRef.current = setTimeout(async () => {
            if (isUnmountingRef.current || !isAuthenticated) {
                console.log('StompClientContext: Reconnect attempt aborted before execution (unmounting or not authenticated).');
                setIsConnecting(false);
                return;
            }
            reconnectAttemptsRef.current++;
            console.log(`StompClientContext: Attempting reconnect (${reconnectAttemptsRef.current}/${MAX_RECONNECT_ATTEMPTS})...`);

            // Try to reuse the last token if available, otherwise get a fresh one
            const tokenToUse = currentTokenRef.current || await getAccessToken();
            if (tokenToUse) {
                // Directly call the connection logic function
                await connectStompLogic(tokenToUse);
            } else {
                console.error("StompClientContext: No token available for reconnect attempt.");
                setIsConnecting(false);
            }
        }, RECONNECT_DELAY);
    }, [isAuthenticated, getAccessToken, clearReconnectTimeout, connectStompLogic]); // Depends on connectStompLogic


    // The `connect` function exposed to consumers, ensures token fetching
    const connect = useCallback(async (token) => {
        let tokenToUse = token;
        if (!tokenToUse) {
            tokenToUse = await getAccessToken();
        }
        if (tokenToUse) {
            await connectStompLogic(tokenToUse);
        } else {
            console.error("StompClientContext: Cannot connect, no token available.");
        }
    }, [getAccessToken, connectStompLogic]); // Depends on connectStompLogic


    // Context value - expose state and stable action handlers
    // Expose the client instance directly from the ref for components to use
    const contextValue = {
        stompClient: stompClientRef.current,
        isConnected,
        isConnecting,
        connect, // Stable connect function for consumers
        disconnect, // Stable disconnect function
        // We won't provide subscribe/unsubscribe here to encourage components
        // to manage their own subscriptions using the stompClient instance.
    };

    return (
        <StompClientContext.Provider value={contextValue}>
            {children}
        </StompClientContext.Provider>
    );
};