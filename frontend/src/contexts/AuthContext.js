// src/contexts/AuthContext.js
'use client';

import React, {createContext, useState, useContext, useEffect, useCallback} from 'react';
import {authService} from '@/services/auth.service'; // Corrected import path if needed
import {userService} from '@/services/user.service'; // Import userService
import {useRouter} from 'next/navigation';

const AuthContext = createContext(null);

export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true); // Start with loading true
    const router = useRouter();

    // Function to fetch user info and update state
    const fetchUserInfoAndUpdateState = useCallback(async () => {
        try {
            console.log("Fetching user info...");
            const userInfoResponse = await userService.getCurrentUserInfo();
            if (userInfoResponse && userInfoResponse.status === 200 && userInfoResponse.result) {
                setUser(userInfoResponse.result);
                setIsAuthenticated(true);
                console.log("User info fetched and state updated:", userInfoResponse.result);
                return true; // Indicate success
            } else {
                console.error("Invalid user info response:", userInfoResponse);
                await authService.logout(); // Logout if user info is invalid
                setUser(null);
                setIsAuthenticated(false);
                return false; // Indicate failure
            }
        } catch (error) {
            console.error("Failed to fetch user info:", error);
            // Assume token is invalid or expired, logout
            await authService.logout();
            setUser(null);
            setIsAuthenticated(false);
            return false; // Indicate failure
        }
    }, []); // No dependencies needed for useCallback here if it doesn't rely on external state/props

    // Effect to initialize authentication state on component mount
    useEffect(() => {
        const initializeAuth = async () => {
            setLoading(true);
            const accessToken = authService.getToken(); // Use service method
            let authStatus = false;
            if (accessToken) {
                console.log("Access token found, validating and fetching user info...");
                // Optionally, you could add an introspect call here first for quicker validation
                // const isValid = await authService.introspectToken();
                // if (isValid) {
                //    authStatus = await fetchUserInfoAndUpdateState();
                // } else {
                //    await authService.logout(); // Logout if token is invalid
                // }
                authStatus = await fetchUserInfoAndUpdateState();
            } else {
                console.log("No access token found.");
                setUser(null);
                setIsAuthenticated(false);
            }

            // Redirect only after checking auth status and loading is complete
            if (!authStatus && typeof window !== 'undefined' && window.location.pathname !== '/login') {
                console.log("User not authenticated, redirecting to login.");
                router.push('/login');
            }
            setLoading(false); // Set loading false after all checks
        };

        initializeAuth();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchUserInfoAndUpdateState, router]); // Add router and fetch function as dependencies

    // Login function
    const login = async ({maDangNhap, matKhau}) => {
        setLoading(true);
        try {
            // Step 1: Call login service (stores tokens)
            await authService.login({maDangNhap, matKhau});

            // Step 2: Fetch user info using the new token
            const loggedIn = await fetchUserInfoAndUpdateState();
            if (!loggedIn) {
                throw new Error("Failed to fetch user information after login.");
            }
            setLoading(false);
            return true; // Indicate login success
        } catch (error) {
            console.error("Login process failed:", error);
            // Ensure state is reset on failure
            setUser(null);
            setIsAuthenticated(false);
            setLoading(false);
            // authService.login already removes tokens on failure, no need to repeat here
            throw error; // Re-throw error for the component to handle
        }
    };

    // Logout function
    const logout = async () => {
        setLoading(true);
        try {
            await authService.logout(); // Handles API call and token removal
            console.log("Logout successful.");
        } catch (error) {
            // Log the error but proceed with client-side state clearing
            console.error("Logout failed (API or token removal):", error);
        } finally {
            // Always clear state and redirect
            setUser(null);
            setIsAuthenticated(false);
            setLoading(false);
            if (typeof window !== 'undefined') {
                router.push('/login'); // Redirect after state update
            }
        }
    };

    // Get current access token for WebSocket connections
    const getAccessToken = useCallback(() => {
        try {
            return authService.getToken();
        } catch (error) {
            console.error("Error getting access token:", error);
            return null;
        }
    }, []);

    // Provide context value
    return (<AuthContext.Provider value={{
        user, 
        isAuthenticated, 
        loading, 
        login, 
        logout,
        getAccessToken
    }}>
        {!loading ? children : <div>Loading...</div>} {/* Optionally show loading indicator */}
        {/* Or just render children immediately: {children} */}
    </AuthContext.Provider>);
};

// Custom hook to use the AuthContext
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
