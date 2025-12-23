import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Suspense, useMemo } from "react";
import { useDynamicRoutes } from "./routes/routes";
import { ErrorBoundary, FallbackProps } from "react-error-boundary";
import { LoadingData } from "./helper/loadingData";
import { useAuth } from "./components/ContextApi/AuthContext";

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre>{error.message}</pre>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  );
}

const App = () => {
  const { loading } = useAuth();
  const routes = useDynamicRoutes();

  const router = useMemo(() => createBrowserRouter(routes), [routes]);
  if (loading) return <LoadingData />;
  return (
    <>
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <Suspense fallback={<LoadingData />}>
          <RouterProvider router={router} />
        </Suspense>
      </ErrorBoundary>
    </>
  );
};

export default App;
