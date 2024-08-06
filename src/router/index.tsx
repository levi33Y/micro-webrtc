import {createBrowserRouter, RouterProvider,} from "react-router-dom";
import {Offer} from "../page/offer";
import {Answer} from "../page/answer";
import {Entrance} from "../page/entrance";

const router = createBrowserRouter([
    {
        path: "/",
        children: [
            {
                index: true,
                element: <Entrance/>
            },
            {
                path: "/offer",
                element: <Offer/>,
            },
            {
                path: "/answer",
                element: <Answer/>,
            },
        ],
    },
    {
        path: "*",
        element: (
            <div
                className="flex justify-center mt-[10%] text-[1.5rem] text-transparent bg-gradient-to-b from-[#49A7FF] to-[#796CFF] bg-clip-text font-semibold">
                頁面不存在 Not found
            </div>
        ),
    },
]);

export const Router = () => {
    return <RouterProvider router={router}/>;
};
