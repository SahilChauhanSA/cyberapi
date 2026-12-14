let socket = null;

export const connectSocket = () => {

    socket = new WebSocket(
        "ws://127.0.0.1:8000/ws/dashboard"
    );

    return socket;

};

export const getSocket = () => socket;