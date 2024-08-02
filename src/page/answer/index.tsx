import {useEffect, useRef} from "react";

export const Answer = () => {
    const answerRef = useRef<HTMLDivElement>(null)

    const localVideo = answerRef.current?.querySelector('#local')

    const remoteVideo = answerRef.current?.querySelector('#remote')

    const socket = new WebSocket('ws://localhost:3000/ws');

    const peer = new RTCPeerConnection()

    //
    navigator.mediaDevices.getUserMedia({video: true, audio: true})
        .then(stream => {
            localVideo.srcObject = stream;

            stream.getTracks().forEach(track => {
                peer.addTrack(track, stream);
            });
        });

    //
    peer.onicecandidate = e => {
        if (e.candidate) {
            socket.send(JSON.stringify({
                type: 'offer_ice',
                iceCandidate: e.candidate
            }));
        }
    };

    socket.onmessage = e => {
        const { type, sdp, iceCandidate } = JSON.parse(e.data);
        if (type === 'offer_ice') {
            peer.addIceCandidate(iceCandidate);
        }
    }

    //
    socket.onmessage = e => {
        const { type, sdp, iceCandidate } = JSON.parse(e.data);
        if (type === 'offer') {
            navigator.mediaDevices.getUserMedia();        // 与发起方一致，省略
            const offerSdp = new RTCSessionDescription({ type, sdp });
            peer.setRemoteDescription(offerSdp).then(() => {
                peer.createAnswer(answer => {
                    socket.send(JSON.stringify(answer));
                    peer.setLocalDescription(answer)
                });
            });
        }
    }

    useEffect(() => {
        if (answerRef) {

        }
    }, [answerRef])


    return (<>
        <div ref={answerRef} className="flex h-screen w-screen">
            <div className="w-[80%] p-10 box-border flex justify-center items-center">
                <div id="remote" className="bg-violet-950 size-full relative">

                    <div id="local" className="bg-zinc-700 size-1/5 absolute bottom-0 right-0"></div>
                </div>
            </div>
            <div className="flex-1 p-10">
                <div>发送</div>
            </div>
        </div>
    </>)
}