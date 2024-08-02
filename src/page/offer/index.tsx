import {useEffect, useRef} from "react";

export const Offer = () => {
    const offerRef = useRef<HTMLDivElement>(null)

    let remoteVideo:HTMLVideoElement

    let localVideo:HTMLVideoElement

    const PeerConnection = window.RTCPeerConnection || window.mozRTCPeerConnection || window.webkitRTCPeerConnection;

    const peer = new PeerConnection();

    const socket = new WebSocket('ws://localhost:3000/ws');

    // socket
    socket.onopen = () => {
        console.log("start-1 onopen success")
    }

    socket.onmessage = (e) => {
        const { type, sdp, iceCandidate } = JSON.parse(e.data)

        if(type === 'offer_ice') peer.addIceCandidate(iceCandidate);

        if(type === 'offer') live(new RTCSessionDescription({ type, sdp }));
    };

    // //RTC
    peer.ontrack = e => {
        if (e && e.streams) {
            remoteVideo.srcObject = e.streams[0];

            console.log("start-5 ontrack success")
        }
    };

    peer.onicecandidate = e => {
        if (e.candidate) {
            socket.send(JSON.stringify({
                type: `offer_ice`,
                iceCandidate: e.candidate
            }));

            console.log("start-6 loading......")
        } else {
            console.log("start-7 success !!!")
        }
    };

    // video/message
    async function live(sdp) {
        localVideo = offerRef.current?.querySelector('#local') as HTMLVideoElement

        remoteVideo = offerRef.current?.querySelector('#remote') as HTMLVideoElement

        const stream = await navigator.mediaDevices.getUserMedia({video: true, audio: true})

        console.log("start-2 getUserMedia success")

        localVideo.srcObject = stream;

        stream.getTracks().forEach(track => {
            peer.addTrack(track, stream);
        });


        if(!sdp) {
            const offer = await peer.createOffer();

            await peer.setLocalDescription(offer);

            console.log("start-3 createOffer success")

            socket.send(JSON.stringify(offer));

            console.log("start-4 setLocalDescription success")
        } else {
            await peer.setRemoteDescription(sdp);

            const answer = await peer.createAnswer();

            socket.send(JSON.stringify(answer))

            await peer.setLocalDescription(answer);
        }
    }

    useEffect(() => {

    }, [offerRef])

    return (<>
        <div ref={offerRef} className="flex h-screen w-screen">
            <div className="w-[80%] p-2 box-border flex justify-center items-center relative">
                <video id="remote" className="bg-violet-950 size-full"/>
                <video id="local" className="bg-zinc-700 size-1/5 absolute bottom-2 right-2"/>
            </div>
            <div className="flex-1 p-2 flex flex-col">
                <div className="w-full flex-1 rounded-md border border-gray-300 border-b-gray-50">
                    ----- 秀逗 ------
                </div>
                <div className="w-full pb-2 flex">
                    評論：
                    <input className="flex-1" placeholder="言論需要在60字內" type="text"/>
                </div>
                <div className="flex gap-1 justify-center items-center">
                    <button
                        className="w-full h-[3rem] flex justify-center items-center bg-gradient-to-r from-purple-400 to-indigo-500 rounded-md transform transition duration-100 hover:scale-105 active:scale-95">
                        <span className="text-white font-bold"
                              onClick={() => live()}
                        >开始直播</span>
                    </button>
                    <button
                        className="w-full h-[3rem] flex justify-center items-center bg-gradient-to-r from-red-500 to-yellow-300 rounded-md transform transition duration-100 hover:scale-105 active:scale-95">
                        <span className="text-white font-bold">发送</span>
                    </button>
                </div>
            </div>
        </div>
    </>)
}