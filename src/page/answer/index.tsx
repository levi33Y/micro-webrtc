import {useEffect, useMemo, useRef, useState} from "react";

export const Answer = () => {
    const [searchValue, setSearchValue] = useState<string>("")

    const socket: WebSocket = useMemo(() => new WebSocket('ws://localhost:3000/ws'), []);

    const peer: RTCPeerConnection = useMemo(() => {
        const PeerConnection = window.RTCPeerConnection || window.mozRTCPeerConnection || window.webkitRTCPeerConnection;

        return new PeerConnection();
    }, []);

    const localVideoRef = useRef<HTMLVideoElement>(null);
    const onView = async (sdp: RTCSessionDescriptionInit) => {
        await peer.setRemoteDescription(sdp);

        const answer = await peer.createAnswer();

        await peer.setLocalDescription(answer);
    }

    useEffect(() => {
        localVideoRef.current.onloadeddata = () => {
            localVideoRef.current.play();
        }

        // socket
        socket.onmessage = (e) => {
            const {type, sdp, iceCandidate} = JSON.parse(e.data)

            console.log(type)

            switch (type) {
                case 'answer':
                    peer.setRemoteDescription(new RTCSessionDescription({type, sdp}));
                    break;
                case 'offer':
                    onView(new RTCSessionDescription({type, sdp}));
                    break;
                case 'ice':
                    peer.addIceCandidate(iceCandidate);
                    break;
                default:
                    console.log(e.data);
                    break;
            }
        }

        // RTC
        peer.ontrack = e => {
            if (e && e.streams) {
                console.log(e.streams)

                console.log(e.streams.at(0))

                localVideoRef.current.srcObject = e.streams.at(0);
            }
        };

        peer.onicecandidate = e => {
            if (e.candidate) {
                socket.send(JSON.stringify({
                    type: `ice`,
                    iceCandidate: e.candidate
                }));
            }
        }

    });

    return (
        <>
            <div className="flex h-screen w-screen">
                <div className="w-[80%] p-2 box-border flex justify-center items-center relative">
                    <video ref={localVideoRef} className="bg-violet-950 size-full"/>
                </div>
                <div className="flex-1 p-2 flex flex-col">
                    <div className="w-full flex-1 rounded-md border border-gray-300 border-b-gray-50">
                        ------ 秀逗 ------
                    </div>
                    <div className="w-full pb-2 flex">
                        評論：
                        <input value={searchValue} className="flex-1" placeholder="言論需要在60字內" type="text"
                               onChange={(e) => setSearchValue(e.target.value)}/>
                    </div>
                    <div className="flex gap-1 justify-center items-center">
                        <button
                            className="w-full h-[3rem] flex justify-center items-center bg-gradient-to-r from-red-500
                            to-yellow-300 rounded-md transform transition duration-100 hover:scale-105 active:scale-95"
                            onClick={() => onSend()}>
                            <span className="text-white font-bold">发送</span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}