import { EditorView } from '../views/EditorView'
import { HomeView } from '../views/HomeView'
import { LibraryView } from '../views/LibraryView'
import { RemindersView } from '../views/RemindersView'
import { SnippetsView } from '../views/SnippetsView'
import { createBrowserRouter } from "react-router";


export const appRouter = createBrowserRouter([
    {
        path: '/',
        element: <EditorView />,
    },
    {
        path: '/',
        element: <HomeView/>,
    },
    {
        path: '/',
        element: <LibraryView/>,
    },
    {
        path: '/',
        element: <RemindersView />,
    },
    {
        path: '/',
        element: <SnippetsView/>,
    },
]);
