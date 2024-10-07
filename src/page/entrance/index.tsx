import { Link } from "react-router-dom";

export const Entrance = () => {
  return (
    <>
      <div className="h-screen w-screen flex gap-10 justify-center items-center">
        <Link to="/offer">开直播</Link>
        <Link to="/answer">看直播</Link>
      </div>
    </>
  );
};
