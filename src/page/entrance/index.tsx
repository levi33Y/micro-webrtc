import {Link} from "react-router-dom";
import {useMemo} from "react";

export const Entrance = () => {
    return (<>
        <div className="h-screen w-screen flex gap-10 justify-center items-center">
            <Link to="/offer" target="_blank">开直播</Link>
            <Link to="/answer" target="_blank">看直播</Link>
        </div>
    </>)
}