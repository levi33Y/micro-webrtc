import {useEffect, useRef, useState} from "react";
import "webrtc-adapter"
export const Answer = () => {
    const localVideoRef = useRef<HTMLVideoElement>(null);

    const socket = useRef<WebSocket>(new WebSocket('ws://localhost:3000/ws'))

    const peer = useRef<RTCPeerConnection>(new RTCPeerConnection)

    const [searchValue, setSearchValue] = useState<string>("")

    const [loading, setLoading] = useState<boolean>(false)

    const [offerSdp, setOfferSdp] = useState<any>({})

    const onView = async (sdp: RTCSessionDescriptionInit) => {
        await peer.current.setRemoteDescription(sdp);

        const answer = await peer.current.createAnswer();

        socket.current.send(JSON.stringify(answer));

        await peer.current.setLocalDescription(answer);
    }

    const onSend = () => {
        if (!searchValue) return

        socket.current.send(searchValue)
    }

    useEffect(() => {
        localVideoRef.current.onloadeddata = () => {
            localVideoRef.current.play();
        }

        // socket
        socket.current.onmessage = (e) => {
            const {type, sdp, iceCandidate} = JSON.parse(e.data)

            switch (type) {
                case 'offer':
                    onView(new RTCSessionDescription({type, sdp}));
                    break;
                case 'ice':
                    peer.current.addIceCandidate(iceCandidate);
                    break;
                default:
                    console.log(e.data);
                    break;
            }
        }

        // RTC
        peer.current.ontrack = e => {
            if (e && e.streams) {
                localVideoRef.current.srcObject = e.streams.at(0);
            }
        };

        peer.current.onicecandidate = e => {
            if (e.candidate) {
                socket.current.send(JSON.stringify({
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
                    <button
                        className="w-full h-[3rem] flex justify-center items-center
             bg-gradient-to-r from-purple-400 to-indigo-500 rounded-md
             transform transition duration-100 hover:scale-105 active:scale-95
             "
                        onClick={() => {
                            if (!loading) {}
                        }}
                    >
                        {loading ? (
                            <span className="text-white font-bold animate-pulse">加载中...</span>
                        ) : (
                            <span className="text-white font-bold">观看直播</span>
                        )}
                    </button>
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