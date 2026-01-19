import React from 'react';
import { Navigate } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';

const AuthRequired = ({ children }) => {
    const { currentUser, token } = useShop();

    if (!currentUser && !token) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default AuthRequired;
