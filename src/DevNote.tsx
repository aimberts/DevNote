import { RouterProvider } from "react-router";
import { appRouter } from './router/app.router'

export const DevNote = () => {
    return (
        <>
            <RouterProvider router={appRouter} />
        </>

    )
}
