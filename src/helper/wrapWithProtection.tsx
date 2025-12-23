import { RouteObject } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

export const wrapWithProtection = (routes: RouteObject[]): RouteObject[] => {
  return routes.map(route => {
    const wrappedRoute = { ...route };

    // DO NOT wrap layout-level route with ProtectedRoute
    if (wrappedRoute.children) {
      wrappedRoute.children = wrappedRoute.children.map(child => ({
        ...child,
        element: child.element ? (
          <ProtectedRoute>{child.element}</ProtectedRoute>
        ) : undefined,
      }));
    }

    return wrappedRoute;
  });
};

