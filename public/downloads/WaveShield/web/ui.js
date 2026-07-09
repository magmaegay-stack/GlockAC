/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/DevTools.ts":
/*!*************************************************************************************!*\
  !*** ../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/DevTools.ts ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DevTools: () => (/* binding */ DevTools)
/* harmony export */ });
class DevTools {
    static detectionObject = null;
    static isMonitoring = false;
    static startMonitoring() {
        if (this.isMonitoring)
            return;
        this.isMonitoring = true;
        this.setupDetectionObject();
    }
    static stopMonitoring() {
        this.isMonitoring = false;
        this.detectionObject = null;
    }
    static setupDetectionObject() {
        this.detectionObject = Object.defineProperties(new Error(), {
            message: {
                get: () => {
                    this.handleDetection();
                    return "";
                },
                configurable: false,
            },
            toString: {
                value: () => {
                    if (new Error().stack?.includes("toString@")) {
                        console.log("Safari dev tools detected");
                    }
                    return "";
                },
                configurable: false,
            },
        });
        console.log(this.detectionObject);
    }
    static handleDetection() {
        if (!this.isMonitoring)
            return;
        try {
            fetch(`https://${GetParentResourceName()}/devtools`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json; charset=UTF-8",
                },
                body: JSON.stringify({}),
            }).catch((err) => console.error("Failed to report devtools:", err));
        }
        catch (error) {
            console.error("DevTools detection error:", error);
        }
    }
}


/***/ }),

/***/ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/HardwareIdentifier.ts":
/*!***********************************************************************************************!*\
  !*** ../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/HardwareIdentifier.ts ***!
  \***********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   HardwareIdentifier: () => (/* binding */ HardwareIdentifier)
/* harmony export */ });
class HardwareIdentifier {
    static async GetHWID() {
        try {
            const videoCardInfos = await this.getVideoCardInfo();
            const audioContext = new (window.AudioContext ||
                window.webkitAudioContext)();
            const storage = await navigator.storage.estimate();
            const audioDevices = await navigator.mediaDevices.enumerateDevices();
            const audioDeviceLabels = audioDevices
                .map((device) => device.label || "Unknown Device")
                .join(", ");
            const navigator_any = navigator;
            const performance_any = performance;
            const hwComponents = [
                videoCardInfos.vendor,
                videoCardInfos.renderer,
                navigator.hardwareConcurrency,
                navigator_any.deviceMemory,
                screen.width,
                screen.height,
                screen.colorDepth,
                devicePixelRatio,
                navigator.language,
                navigator_any.connection?.rtt,
                navigator_any.connection?.effectiveType,
                navigator_any.connection?.type,
                performance_any.memory?.jsHeapSizeLimit,
                storage.quota || 0,
                audioDeviceLabels,
                Intl.DateTimeFormat().resolvedOptions().timeZone,
                new Date().getTimezoneOffset(),
                audioContext.sampleRate,
            ];
            const hwid = hwComponents.join("|");
            return "fid:" + (await this.SHA256(hwid));
        }
        catch (error) {
            console.error("Error generating HWID:", error);
            return null;
        }
    }
    static async GetStorageId() {
        try {
            let uidNui = localStorage.getItem("__WS_UID_NUI");
            if (!uidNui) {
                uidNui = await this.generateUID();
                localStorage.setItem("__WS_UID_NUI", uidNui);
            }
            return "sid:" + uidNui;
        }
        catch (error) {
            console.error("Error getting UID from localStorage:", error);
            return null;
        }
    }
    static IsValidSystemLanguage() {
        try {
            return Intl.getCanonicalLocales(nuiSystemLanguages).length > 0;
        }
        catch (e) {
            return false;
        }
    }
    static IsValidTimezone() {
        try {
            const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            const testDate = new Date('2025-01-01T12:00:00Z');
            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: userTimeZone,
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            const formatted = formatter.format(testDate);
            const isValidFormat = Boolean(formatted && formatted.length > 0);
            const isNotEmpty = Boolean(userTimeZone && userTimeZone.trim().length > 0);
            const hasValidFormat = (userTimeZone.includes('/') ||
                userTimeZone === 'UTC');
            return isValidFormat && isNotEmpty && hasValidFormat;
        }
        catch (error) {
            return false;
        }
    }
    static async generateUID() {
        return this.SHA256(Math.random().toString(36).substr(2, 9));
    }
    static async SHA256(message) {
        const encoder = new TextEncoder();
        const data = encoder.encode(message);
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray
            .map((byte) => byte.toString(16).padStart(2, "0"))
            .join("");
        return hashHex;
    }
    static async getVideoCardInfo() {
        try {
            const canvas = document.createElement("canvas");
            const gl = canvas.getContext("webgl") ||
                canvas.getContext("experimental-webgl");
            if (!gl) {
                throw new Error("Could not create WebGL context");
            }
            const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
            const vendor = debugInfo
                ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)
                : "Unknown Vendor";
            const renderer = debugInfo
                ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
                : "Unknown Renderer";
            return { vendor, renderer };
        }
        catch (error) {
            console.error("Error getting video card info:", error);
            return { vendor: "Unknown Vendor", renderer: "Unknown Renderer" };
        }
    }
}


/***/ }),

/***/ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/HeartbeatSystem.ts":
/*!********************************************************************************************!*\
  !*** ../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/HeartbeatSystem.ts ***!
  \********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   HeartbeatSystem: () => (/* binding */ HeartbeatSystem)
/* harmony export */ });
class HeartbeatSystem {
    static interval;
    static heartbeatFrequency = 10000;
    static isRunning = false;
    static start() {
        if (this.isRunning)
            return;
        this.isRunning = true;
        this.setupNUIListener();
        this.startHeartbeatLoop();
    }
    static stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = undefined;
        }
        this.isRunning = false;
    }
    static setupNUIListener() {
        window.addEventListener('message', (event) => {
            if (event.data.action === 'heartbeat_request') {
                this.handleHeartbeatRequest(event.data);
            }
        });
    }
    static async handleHeartbeatRequest(data) {
        try {
            if (!data.token) {
                return;
            }
            await this.sendHeartbeatResponse(data.token);
        }
        catch (error) { }
    }
    static async sendHeartbeatResponse(token) {
        fetch(`https://${GetParentResourceName()}/nui_heartbeat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json; charset=UTF-8",
            },
            body: JSON.stringify({
                type: "heartbeat_request",
                token: token,
            }),
        });
    }
    static startHeartbeatLoop() {
        this.interval = window.setInterval(() => {
            this.sendHeartbeatLoop();
        }, this.heartbeatFrequency);
    }
    static async sendHeartbeatLoop() {
        try {
            const response = await fetch(`https://${GetParentResourceName()}/nui_heartbeat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json; charset=UTF-8",
                },
                body: JSON.stringify({
                    type: "heartbeat_loop",
                }),
            });
            if (!response.ok) {
                this.handleFailedHeartbeat("no_response");
                return;
            }
            const data = await response.text();
            if (!data || !Number(data)) {
                this.handleFailedHeartbeat("no_callback");
                return;
            }
            else if (Number(data) > 30000) {
                this.handleFailedHeartbeat("thread");
                return;
            }
        }
        catch (error) {
        }
    }
    static handleFailedHeartbeat(reason = "") {
        fetch(`https://${GetParentResourceName()}/no_heartbeat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json; charset=UTF-8",
            },
            body: JSON.stringify({
                reason: reason,
            }),
        });
    }
}


/***/ }),

/***/ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/ScreenRecorder.ts":
/*!*******************************************************************************************!*\
  !*** ../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/ScreenRecorder.ts ***!
  \*******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ScreenRecorder: () => (/* binding */ ScreenRecorder)
/* harmony export */ });
/* harmony import */ var _capture__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./capture */ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/capture.ts");
/* harmony import */ var _capture_stream__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./capture-stream */ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/capture-stream.ts");


const DEFAULT_CONFIG = {
    maxVideoFPS: 24,
    videoBitrate: 6500000,
    recordingSegmentDuration: 5000,
    screenshotQuality: 0.8,
    videoWidth: 1280,
    videoHeight: 720,
};
class ScreenRecorder {
    config;
    capture;
    captureStream = null;
    isStreaming = false;
    isCaptureInitializing = false;
    activeConnections = new Map();
    connectionTimestamps = new Map();
    lastOfferTimes = new Map();
    connectingStreams = new Map();
    streamIceServers = new Map();
    cleanupInterval = null;
    maxConnectionsPerStream = 3;
    constructor(config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.capture = new _capture__WEBPACK_IMPORTED_MODULE_0__.Capture();
        this.setupNUICallbacks();
        this.startPeriodicCleanup();
    }
    setupNUICallbacks() {
        window.addEventListener("message", async (event) => {
            if (!event.data?.type)
                return;
            const { type, data } = event.data;
            try {
                let response = { success: false };
                switch (type) {
                    case "webrtc_offer":
                        const iceServers = this.streamIceServers.get(data.streamId);
                        const answer = await this.handleWebRTCOffer(data.offer, data.streamId, iceServers);
                        if (answer) {
                            this.sendToClientScript("webrtc_answer", {
                                answer,
                                streamId: data.streamId,
                            });
                            response = { success: true };
                        }
                        else {
                            this.resetStreamState(data.streamId);
                            response = { success: false, error: "Failed to create answer" };
                        }
                        break;
                    case "webrtc_ice_candidate":
                        await this.handleICECandidate(data.candidate, data.streamId);
                        response = { success: true };
                        break;
                    case "start_stream":
                        if (data.iceServers) {
                            let processedIceServers;
                            if (Array.isArray(data.iceServers)) {
                                processedIceServers = data.iceServers;
                            }
                            else if (typeof data.iceServers === 'object' && data.iceServers.urls) {
                                processedIceServers = [data.iceServers];
                            }
                            else {
                                processedIceServers = [];
                            }
                            if (processedIceServers.length > 0) {
                                this.streamIceServers.set(data.streamId, processedIceServers);
                            }
                        }
                        await this.startStreaming(data.streamId);
                        response = { success: true };
                        break;
                    case "stop_stream":
                        this.stopStreaming(data.streamId);
                        response = { success: true };
                        break;
                    default:
                        return;
                }
                this.sendToClientScript(`${type}_response`, response);
            }
            catch (error) {
                console.error(`Failed to handle ${type}:`, error);
                if (data?.streamId)
                    this.resetStreamState(data.streamId);
                this.sendToClientScript(`${type}_response`, {
                    success: false,
                    error: error instanceof Error ? error.message : "Unknown error",
                });
            }
        });
    }
    async takeScreenshot(uploadWebhook) {
        try {
            const captureConfig = {
                encoding: "webp",
                quality: this.config.screenshotQuality,
                ...(uploadWebhook && { uploadWebhook }),
            };
            return await this.capture.takeScreenshot(captureConfig, uploadWebhook);
        }
        catch (error) {
            console.error("Failed to take screenshot:", error);
            return null;
        }
    }
    async startRecording() {
        if (this.captureStream) {
            console.warn("Recording already started");
            return;
        }
        const streamConfig = {
            videoBitrate: this.config.videoBitrate,
            segmentDuration: this.config.recordingSegmentDuration,
            maxVideoFPS: this.config.maxVideoFPS,
            videoWidth: this.config.videoWidth,
            videoHeight: this.config.videoHeight,
        };
        this.captureStream = new _capture_stream__WEBPACK_IMPORTED_MODULE_1__.CaptureStream(streamConfig);
        await this.captureStream.startRecording();
    }
    async sendLastRecording(uploadWebhook) {
        if (!this.captureStream) {
            console.warn("No recording available - call startRecording() first");
            return;
        }
        await this.captureStream.sendLastRecording(uploadWebhook);
    }
    async handleWebRTCOffer(offer, streamId, iceServers) {
        const now = Date.now();
        if (this.isRapidDuplicate(streamId, now))
            return;
        this.lastOfferTimes.set(streamId, now);
        this.cleanupInactiveConnections(streamId);
        if (!this.enforceConnectionLimits(streamId))
            return;
        this.setConnectionTimeout(streamId, now);
        try {
            if (!this.captureStream?.mediaStream) {
                console.error("Failed to start capture stream, enable gameplay capture in configuration");
                this.resetStreamState(streamId);
                return;
            }
            const peerConnection = this.createPeerConnection(iceServers);
            const connectionId = this.generateConnectionId(streamId);
            this.setupPeerConnectionHandlers(peerConnection, connectionId, streamId);
            this.addVideoTrack(peerConnection, connectionId, streamId);
            await peerConnection.setRemoteDescription(offer);
            const answer = await peerConnection.createAnswer({
                offerToReceiveVideo: false,
                offerToReceiveAudio: false,
            });
            await peerConnection.setLocalDescription(answer);
            this.activeConnections.set(connectionId, peerConnection);
            return answer;
        }
        catch (error) {
            console.error(`Failed to handle WebRTC offer for stream ${streamId}:`, error);
            this.resetStreamState(streamId);
            throw error;
        }
    }
    isRapidDuplicate(streamId, now) {
        const connectingStream = this.connectingStreams.get(streamId);
        if (connectingStream && now - connectingStream.startTime < 1000) {
            console.warn(`Blocking rapid duplicate for stream ${streamId}`);
            return true;
        }
        const lastOfferTime = this.lastOfferTimes.get(streamId);
        if (lastOfferTime && now - lastOfferTime < 1000) {
            console.warn(`Blocking rapid duplicate offer for ${streamId}`);
            return true;
        }
        return false;
    }
    enforceConnectionLimits(streamId) {
        const existingConnections = this.getConnectionsForStream(streamId);
        if (existingConnections.length >= this.maxConnectionsPerStream) {
            console.warn(`Max connections (${this.maxConnectionsPerStream}) reached for stream ${streamId}`);
            const oldestConnection = existingConnections
                .map(([connectionId]) => ({
                connectionId,
                timestamp: this.connectionTimestamps.get(connectionId) || 0,
            }))
                .sort((a, b) => a.timestamp - b.timestamp)[0];
            if (oldestConnection) {
                this.cleanupConnection(oldestConnection.connectionId);
            }
        }
        return true;
    }
    setConnectionTimeout(streamId, startTime) {
        const existingStream = this.connectingStreams.get(streamId);
        if (existingStream) {
            clearTimeout(existingStream.timeout);
        }
        const timeout = setTimeout(() => {
            if (this.connectingStreams.has(streamId)) {
                console.warn(`⏰ Connection timeout for stream ${streamId}`);
                this.resetStreamState(streamId);
            }
        }, 15000);
        this.connectingStreams.set(streamId, { startTime, timeout });
    }
    createPeerConnection(iceServers) {
        const stunServers = [
            {
                urls: [
                    "stun:stun1.l.google.com:19302",
                    "stun:stun2.l.google.com:19302",
                    "stun:stun.cloudflare.com:3478",
                    "stun:openrelay.metered.ca:80"
                ]
            }
        ];
        let finalIceServers = stunServers;
        if (iceServers && iceServers.length > 0) {
            finalIceServers = [...stunServers, ...iceServers];
        }
        return new RTCPeerConnection({
            iceServers: finalIceServers,
            iceTransportPolicy: "all",
            iceCandidatePoolSize: 10,
            bundlePolicy: "max-bundle",
            rtcpMuxPolicy: "require",
        });
    }
    generateConnectionId(streamId) {
        return `${streamId}_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`;
    }
    setupPeerConnectionHandlers(peerConnection, connectionId, streamId) {
        peerConnection.onconnectionstatechange = () => {
            if (this.activeConnections.get(connectionId) !== peerConnection)
                return;
            const state = peerConnection.connectionState;
            if (state === "connected") {
                this.resetStreamState(streamId);
                this.connectionTimestamps.set(connectionId, Date.now());
            }
            else if (["failed", "disconnected", "closed"].includes(state)) {
                this.resetStreamState(streamId);
                this.cleanupConnection(connectionId);
            }
            else if (state === "connecting") {
                setTimeout(() => {
                    if (this.activeConnections.get(connectionId) === peerConnection &&
                        peerConnection.connectionState === "connecting") {
                        this.cleanupConnection(connectionId);
                    }
                }, 10000);
            }
        };
        peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                this.sendToClientScript("ice_candidate", {
                    candidate: event.candidate,
                    streamId,
                });
            }
        };
    }
    addVideoTrack(peerConnection, connectionId, streamId) {
        if (!this.captureStream?.mediaStream)
            return;
        const videoTracks = this.captureStream.mediaStream.getVideoTracks();
        if (videoTracks.length === 0) {
            console.warn("No video tracks available");
            return;
        }
        const clonedTrack = videoTracks[0].clone();
        const sender = peerConnection.addTrack(clonedTrack, this.captureStream.mediaStream);
        const params = sender.getParameters();
        if (params.encodings?.[0]) {
            params.encodings[0].maxBitrate = Math.min(this.config.videoBitrate, 2500000);
            params.encodings[0].maxFramerate = Math.min(this.config.maxVideoFPS, 20);
            params.encodings[0].scaleResolutionDownBy = 1.0;
            sender.setParameters(params);
        }
    }
    async handleICECandidate(candidate, streamId) {
        const connections = this.getConnectionsForStream(streamId);
        for (const [connectionId, peerConnection] of connections) {
            try {
                await peerConnection.addIceCandidate(candidate);
            }
            catch (error) {
                console.warn(`Failed to add ICE candidate to ${connectionId}:`, error);
            }
        }
    }
    getConnectionsForStream(streamId) {
        return Array.from(this.activeConnections.entries()).filter(([key]) => key.startsWith(`${streamId}_`));
    }
    cleanupConnection(connectionId) {
        const peerConnection = this.activeConnections.get(connectionId);
        if (!peerConnection)
            return;
        peerConnection.getSenders().forEach((sender) => {
            if (sender.track) {
                sender.track.stop();
                peerConnection.removeTrack(sender);
            }
        });
        peerConnection.close();
        this.activeConnections.delete(connectionId);
        this.connectionTimestamps.delete(connectionId);
    }
    cleanupInactiveConnections(streamId) {
        const connections = streamId
            ? this.getConnectionsForStream(streamId)
            : Array.from(this.activeConnections.entries());
        let cleaned = 0;
        connections.forEach(([connectionId, conn]) => {
            if (["failed", "disconnected", "closed"].includes(conn.connectionState)) {
                this.cleanupConnection(connectionId);
                cleaned++;
            }
        });
    }
    resetStreamState(streamId) {
        if (streamId) {
            const connectingStream = this.connectingStreams.get(streamId);
            if (connectingStream) {
                clearTimeout(connectingStream.timeout);
                this.connectingStreams.delete(streamId);
            }
            this.streamIceServers.delete(streamId);
        }
        else {
            this.isStreaming = false;
            this.connectingStreams.forEach((value) => clearTimeout(value.timeout));
            this.connectingStreams.clear();
            this.streamIceServers.clear();
        }
    }
    async startStreaming(streamId) {
        if (!this.captureStream?.mediaStream) {
            console.warn("No capture stream available, enable gameplay capture in configuration");
            return;
        }
        this.isStreaming = true;
        this.sendToClientScript("stream_started", { streamId });
    }
    stopStreaming(streamId) {
        if (streamId) {
            this.resetStreamState(streamId);
            this.getConnectionsForStream(streamId).forEach(([connectionId]) => this.cleanupConnection(connectionId));
            this.sendToClientScript("stream_stopped", { streamId });
            if (this.activeConnections.size === 0) {
                this.isStreaming = false;
            }
        }
        else {
            this.isStreaming = false;
            this.resetStreamState();
            Array.from(this.activeConnections.keys()).forEach((connectionId) => this.cleanupConnection(connectionId));
            this.lastOfferTimes.clear();
            this.streamIceServers.clear();
            this.sendToClientScript("stream_stopped", {});
        }
    }
    sendToClientScript(eventType, data) {
        if (typeof fetch !== "undefined" &&
            typeof GetParentResourceName !== "undefined") {
            fetch(`https://${GetParentResourceName()}/webrtc_event`, {
                method: "POST",
                headers: { "Content-Type": "application/json; charset=UTF-8" },
                body: JSON.stringify({ eventType, data }),
            }).catch((error) => console.error("Failed to send to client script:", error));
        }
    }
    startPeriodicCleanup() {
        this.cleanupInterval = setInterval(() => this.cleanupInactiveConnections(), 5000);
    }
    destroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
        this.stopStreaming();
        this.resetStreamState();
        if (this.captureStream) {
            this.captureStream.destroy();
            this.captureStream = null;
        }
        this.capture.destroy();
        this.isStreaming = false;
    }
}


/***/ }),

/***/ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/capture-stream.ts":
/*!*******************************************************************************************!*\
  !*** ../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/capture-stream.ts ***!
  \*******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CaptureStream: () => (/* binding */ CaptureStream)
/* harmony export */ });
/* harmony import */ var _gameview__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./gameview */ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/gameview.ts");

class CaptureStream {
    gameView = null;
    canvas = null;
    mediaStream = null;
    isRecording = false;
    config;
    activeSessions = new Map();
    completedRecording = null;
    recordingInterval = null;
    constructor(config = {}) {
        this.config = config;
    }
    async startRecording() {
        if (this.isRecording) {
            console.warn("Recording already in progress");
            return;
        }
        try {
            this.canvas = document.createElement("canvas");
            this.canvas.width = this.config.videoWidth ?? 1280;
            this.canvas.height = this.config.videoHeight ?? 720;
            this.gameView = (0,_gameview__WEBPACK_IMPORTED_MODULE_0__.createGameView)(this.canvas);
            await new Promise((resolve) => setTimeout(resolve, 500));
            this.gameView.renderOnce();
            await new Promise((resolve) => setTimeout(resolve, 100));
            const testBlob = await new Promise((resolve) => {
                this.canvas.toBlob(resolve, "image/webp", 0.1);
            });
            if (!testBlob || testBlob.size < 1000) {
                throw new Error("WebGL hook not capturing game content properly");
            }
            this.mediaStream = this.canvas.captureStream(this.config.maxVideoFPS ?? 24);
            if (!this.mediaStream) {
                throw new Error("Failed to create media stream");
            }
            this.isRecording = true;
            this.gameView.startContinuousRender(this.config.maxVideoFPS ?? 24);
            this.startNewRecording();
            this.recordingInterval = setInterval(() => {
                if (this.isRecording) {
                    this.startNewRecording();
                }
            }, 2500);
        }
        catch (error) {
            console.error("Failed to start recording:", error);
            this.cleanup();
            throw error;
        }
    }
    startNewRecording() {
        if (!this.mediaStream) {
            console.error("No media stream available");
            return;
        }
        try {
            const sessionId = `recording_${Date.now()}`;
            const options = {
                mimeType: "video/webm;codecs=h264",
                audioBitsPerSecond: 0,
                videoBitsPerSecond: this.config.videoBitrate ?? 6500000,
            };
            const recorder = new MediaRecorder(this.mediaStream, options);
            const chunks = [];
            const session = {
                recorder,
                chunks,
                startTime: Date.now(),
            };
            recorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    chunks.push(event.data);
                }
                else {
                    console.warn(`Received empty video chunk for ${sessionId}`);
                }
            };
            recorder.onerror = (error) => {
                console.error(`MediaRecorder error for ${sessionId}:`, error);
                this.activeSessions.delete(sessionId);
            };
            recorder.onstop = () => {
                if (chunks.length > 0) {
                    const videoBlob = new Blob(chunks, {
                        type: recorder.mimeType || "video/webm",
                    });
                    this.completedRecording = videoBlob;
                }
                this.activeSessions.delete(sessionId);
            };
            this.activeSessions.set(sessionId, session);
            recorder.start();
            setTimeout(() => {
                if (recorder.state === "recording") {
                    recorder.stop();
                }
            }, this.config.segmentDuration ?? 5000);
        }
        catch (error) {
            console.error("Failed to start new recording session:", error);
        }
    }
    stopRecording() {
        if (!this.isRecording) {
            console.warn("No recording in progress");
            return;
        }
        try {
            if (this.recordingInterval) {
                clearInterval(this.recordingInterval);
                this.recordingInterval = null;
            }
            this.activeSessions.forEach((session) => {
                if (session.recorder.state === "recording") {
                    session.recorder.stop();
                }
            });
            this.isRecording = false;
        }
        catch (error) {
            console.error("Error stopping recording:", error);
        }
    }
    async sendLastRecording(uploadWebhook) {
        try {
            if (this.activeSessions.size > 0) {
                await this.waitForLatestRecording();
            }
            if (!this.completedRecording) {
                console.warn("No completed recording available");
                return;
            }
            const latestRecording = this.completedRecording;
            if (!latestRecording || latestRecording.size === 0) {
                console.error("Latest recording is empty or undefined");
                return;
            }
            if (uploadWebhook && uploadWebhook != "r2") {
                await this.uploadVideo(latestRecording, uploadWebhook);
                return;
            }
            try {
                await this.uploadVideoToR2(latestRecording);
            }
            catch (error) {
                console.warn("R2 upload failed:", error);
            }
        }
        catch (error) {
            console.error("Failed to send latest recording:", error);
        }
    }
    async waitForLatestRecording() {
        if (this.activeSessions.size === 0) {
            return;
        }
        let latestSession = null;
        let latestStartTime = 0;
        this.activeSessions.forEach((session) => {
            if (session.startTime > latestStartTime) {
                latestStartTime = session.startTime;
                latestSession = session;
            }
        });
        if (!latestSession) {
            return;
        }
        return new Promise((resolve) => {
            if (!latestSession) {
                resolve();
                return;
            }
            const checkCompletion = () => {
                if (!latestSession || latestSession.recorder.state === "inactive") {
                    resolve();
                }
                else {
                    setTimeout(checkCompletion, 100);
                }
            };
            if (latestSession.recorder.state === "inactive") {
                resolve();
            }
            else {
                checkCompletion();
            }
        });
    }
    async uploadVideoToR2(blob) {
        try {
            const urlResponse = await fetch("https://api.waveshield.xyz/api/r2/upload", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    fileType: "video",
                    fileSize: blob.size,
                    contentType: blob.type.split(';')[0]
                })
            });
            if (!urlResponse.ok) {
                throw new Error(`Failed to get upload URL: ${urlResponse.status}`);
            }
            const urlData = await urlResponse.json();
            if (!urlData.success || !urlData.data) {
                throw new Error("Invalid response from upload URL endpoint");
            }
            const { uploadUrl, publicUrl } = urlData.data;
            const uploadResponse = await fetch(uploadUrl, {
                method: "PUT",
                headers: {
                    "Content-Type": blob.type
                },
                body: blob
            });
            if (!uploadResponse.ok) {
                throw new Error(`R2 upload failed: ${uploadResponse.status}`);
            }
            fetch(`https://${GetParentResourceName()}/saveVideoData`, {
                method: "POST",
                body: JSON.stringify({ videoUrl: publicUrl }),
            }).catch(console.error);
        }
        catch (error) {
            console.error("Failed to upload video to R2:", error);
            throw error;
        }
    }
    async uploadVideo(blob, webhook) {
        try {
            const formData = new FormData();
            formData.append("files[]", blob, `waveshield-capture.webm`);
            const response = await fetch(webhook, {
                method: "POST",
                body: formData,
            });
            if (!response.ok) {
                throw new Error(`Upload failed: ${response.status}`);
            }
            const data = await response.json();
            const url = data?.attachments?.[0]?.proxy_url;
            if (url) {
                fetch(`https://${GetParentResourceName()}/saveVideoData`, {
                    method: "POST",
                    body: JSON.stringify({ videoUrl: url }),
                }).catch(console.error);
            }
        }
        catch (error) {
            console.error("Failed to upload video:", error);
            throw error;
        }
    }
    destroy() {
        this.stopRecording();
        this.cleanup();
    }
    cleanup() {
        if (this.recordingInterval) {
            clearInterval(this.recordingInterval);
            this.recordingInterval = null;
        }
        this.activeSessions.forEach((session) => {
            if (session.recorder.state === "recording") {
                session.recorder.stop();
            }
        });
        this.activeSessions.clear();
        this.completedRecording = null;
        if (this.gameView) {
            this.gameView.stopContinuousRender();
            this.gameView.destroy();
            this.gameView = null;
        }
        if (this.canvas) {
            this.canvas.remove();
            this.canvas = null;
        }
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach((track) => track.stop());
            this.mediaStream = null;
        }
        this.isRecording = false;
    }
}


/***/ }),

/***/ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/capture.ts":
/*!************************************************************************************!*\
  !*** ../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/capture.ts ***!
  \************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Capture: () => (/* binding */ Capture)
/* harmony export */ });
/* harmony import */ var _gameview__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./gameview */ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/gameview.ts");

class Capture {
    gameView = null;
    canvas = null;
    isInitialized = false;
    async initialize() {
        if (this.isInitialized)
            return;
        this.canvas = document.createElement("canvas");
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.gameView = (0,_gameview__WEBPACK_IMPORTED_MODULE_0__.createGameView)(this.canvas);
        await new Promise((resolve) => setTimeout(resolve, 100));
        this.isInitialized = true;
    }
    async takeScreenshot(config = {}, uploadWebhook) {
        try {
            await this.initialize();
            if (!this.canvas || !this.gameView) {
                throw new Error("Failed to initialize capture resources");
            }
            const encoding = config.encoding ?? "webp";
            const quality = config.quality ?? 0.8;
            this.gameView.renderOnce();
            await new Promise((resolve) => setTimeout(resolve, 16));
            const blob = await this.createBlob(this.canvas, encoding, quality);
            if (!blob) {
                throw new Error("Failed to create screenshot blob");
            }
            if (uploadWebhook && uploadWebhook != "r2") {
                const url = await this.uploadScreenshot(blob, uploadWebhook);
                return url;
            }
            try {
                const url = await this.uploadToR2(blob);
                return url;
            }
            catch (error) {
                return URL.createObjectURL(blob);
            }
        }
        catch (error) {
            console.error("❌ Failed to take screenshot:", error);
            return null;
        }
    }
    createBlob(canvas, encoding, quality) {
        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                resolve(blob);
            }, `image/${encoding}`, quality);
        });
    }
    async uploadToR2(blob) {
        try {
            const urlResponse = await fetch("https://api.waveshield.xyz/api/r2/upload", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    fileType: "screenshot",
                    fileSize: blob.size,
                    contentType: blob.type.split(';')[0]
                })
            });
            if (!urlResponse.ok) {
                throw new Error(`Failed to get upload URL: ${urlResponse.status}`);
            }
            const urlData = await urlResponse.json();
            if (!urlData.success || !urlData.data) {
                throw new Error("Invalid response from upload URL endpoint");
            }
            const { uploadUrl, publicUrl } = urlData.data;
            const uploadResponse = await fetch(uploadUrl, {
                method: "PUT",
                headers: {
                    "Content-Type": blob.type
                },
                body: blob
            });
            if (!uploadResponse.ok) {
                throw new Error(`R2 upload failed: ${uploadResponse.status}`);
            }
            fetch(`https://${GetParentResourceName()}/screenshotSaved`, {
                method: "POST",
                body: JSON.stringify({ screenshotUrl: publicUrl }),
            }).catch(console.error);
            return publicUrl;
        }
        catch (error) {
            console.error("❌ Failed to upload screenshot to R2:", error);
            return null;
        }
    }
    async uploadScreenshot(blob, webhook) {
        try {
            const formData = new FormData();
            formData.append("files[]", blob, `screenshot-${Date.now()}.webp`);
            const response = await fetch(webhook, {
                method: "POST",
                body: formData,
            });
            if (!response.ok) {
                throw new Error(`Upload failed: ${response.status}`);
            }
            const data = await response.json();
            const url = data?.attachments?.[0]?.proxy_url;
            if (url) {
                fetch(`https://${GetParentResourceName()}/screenshotSaved`, {
                    method: "POST",
                    body: JSON.stringify({ screenshotUrl: url }),
                }).catch(console.error);
                return url;
            }
            return null;
        }
        catch (error) {
            console.error("❌ Failed to upload screenshot:", error);
            return null;
        }
    }
    destroy() {
        if (this.gameView) {
            this.gameView.destroy();
            this.gameView = null;
        }
        if (this.canvas) {
            this.canvas.remove();
            this.canvas = null;
        }
        this.isInitialized = false;
    }
}


/***/ }),

/***/ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/gameview.ts":
/*!*************************************************************************************!*\
  !*** ../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/gameview.ts ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createGameView: () => (/* binding */ createGameView)
/* harmony export */ });
const vertexShaderSrc = `
	attribute vec2 a_position;
	attribute vec2 a_texcoord;
	uniform mat3 u_matrix;
	varying vec2 textureCoordinate;
	void main() {
		gl_Position = vec4(a_position, 0.0, 1.0);
		textureCoordinate = a_texcoord;
	}
`;
const fragmentShaderSrc = `
	varying highp vec2 textureCoordinate;
	uniform sampler2D external_texture;
	void main()
	{
		gl_FragColor = texture2D(external_texture, textureCoordinate);
	}
`;
function makeShader(gl, type, src) {
    const shader = gl.createShader(type);
    if (!shader) {
        throw new Error("Failed to create shader");
    }
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    const infoLog = gl.getShaderInfoLog(shader);
    if (infoLog) {
        console.error(infoLog);
    }
    return shader;
}
function createTexture(gl) {
    const tex = gl.createTexture();
    const texPixels = new Uint8Array([0, 0, 255, 255]);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, texPixels);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
}
function createBuffers(gl) {
    const vertexBuff = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuff);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const texBuff = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, texBuff);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    return { vertexBuff, texBuff };
}
function createProgram(gl) {
    const vertexShader = makeShader(gl, gl.VERTEX_SHADER, vertexShaderSrc);
    const fragmentShader = makeShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSrc);
    const program = gl.createProgram();
    if (!program) {
        throw new Error("Failed to create program");
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.useProgram(program);
    const vloc = gl.getAttribLocation(program, "a_position");
    const tloc = gl.getAttribLocation(program, "a_texcoord");
    return { program, vloc, tloc };
}
function createGameView(canvas) {
    const gl = canvas.getContext("webgl", {
        antialias: false,
        depth: false,
        stencil: false,
        alpha: false,
        desynchronized: true,
        failIfMajorPerformanceCaveat: false,
        powerPreference: "high-performance",
    });
    if (!gl) {
        throw new Error("Failed to create WebGL context");
    }
    let animationFrame;
    let renderInterval;
    let isSetup = false;
    function setupWebGL() {
        if (isSetup)
            return;
        const tex = createTexture(gl);
        const { program, vloc, tloc } = createProgram(gl);
        const { vertexBuff, texBuff } = createBuffers(gl);
        gl.useProgram(program);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(gl.getUniformLocation(program, "external_texture"), 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuff);
        gl.vertexAttribPointer(vloc, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(vloc);
        gl.bindBuffer(gl.ARRAY_BUFFER, texBuff);
        gl.vertexAttribPointer(tloc, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(tloc);
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        isSetup = true;
    }
    function renderFrame() {
        if (!isSetup) {
            setupWebGL();
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const gameView = {
        canvas,
        gl,
        resize: (width, height) => {
            canvas.width = width;
            canvas.height = height;
            gl.viewport(0, 0, width, height);
        },
        renderOnce: () => {
            renderFrame();
        },
        startContinuousRender: (fps = 24) => {
            gameView.stopContinuousRender();
            const intervalMs = 1000 / fps;
            renderInterval = setInterval(() => {
                renderFrame();
            }, intervalMs);
            gameView.renderInterval = renderInterval;
        },
        stopContinuousRender: () => {
            if (renderInterval) {
                clearInterval(renderInterval);
                renderInterval = undefined;
                delete gameView.renderInterval;
            }
            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
                animationFrame = undefined;
                delete gameView.animationFrame;
            }
        },
        destroy: () => {
            gameView.stopContinuousRender();
            isSetup = false;
        },
    };
    setupWebGL();
    return gameView;
}


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!**********************************************************************************!*\
  !*** ../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/index.ts ***!
  \**********************************************************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _DevTools__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./DevTools */ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/DevTools.ts");
/* harmony import */ var _HardwareIdentifier__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./HardwareIdentifier */ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/HardwareIdentifier.ts");
/* harmony import */ var _HeartbeatSystem__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./HeartbeatSystem */ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/HeartbeatSystem.ts");
/* harmony import */ var _ScreenRecorder__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./ScreenRecorder */ "../waveshield-pkg-7dbcf4c6f93adb027b98fb8c3e5960949ab57a70/ui/src/ScreenRecorder.ts");




class WaveShieldUI {
    recorder;
    isInitialized = false;
    constructor() {
        this.recorder = new _ScreenRecorder__WEBPACK_IMPORTED_MODULE_3__.ScreenRecorder();
        this.setupNUIMessageHandler();
        this.init();
    }
    async init() {
        try {
            _DevTools__WEBPACK_IMPORTED_MODULE_0__.DevTools.startMonitoring();
            this.isInitialized = true;
        }
        catch (error) {
            console.error("❌ Failed to initialize WaveShield UI:", error);
        }
    }
    setupNUIMessageHandler() {
        window.addEventListener("message", (event) => {
            if (event.data) {
                this.handleNUIMessage(event.data);
            }
        });
    }
    async handleNUIMessage(message) {
        const { command, ...data } = message;
        try {
            switch (command) {
                case "INIT":
                    break;
                case "GET_TOKENS":
                    await this.handleGetTokens();
                    break;
                case "TAKE_SCREENSHOT":
                    await this.recorder.takeScreenshot(data.uploadWebhook);
                    break;
                case "START_RECORDING":
                    await this.recorder.startRecording();
                    break;
                case "SEND_LAST_RECORDING":
                    await this.recorder.sendLastRecording(data.uploadWebhook);
                    break;
                default:
            }
        }
        catch (error) {
            console.error("Failed to handle NUI message (command: " + command + "):", error);
        }
    }
    async handleGetTokens() {
        const hwid = await _HardwareIdentifier__WEBPACK_IMPORTED_MODULE_1__.HardwareIdentifier.GetHWID();
        const storageId = await _HardwareIdentifier__WEBPACK_IMPORTED_MODULE_1__.HardwareIdentifier.GetStorageId();
        const spooferFlagged = !_HardwareIdentifier__WEBPACK_IMPORTED_MODULE_1__.HardwareIdentifier.IsValidTimezone() ||
            !_HardwareIdentifier__WEBPACK_IMPORTED_MODULE_1__.HardwareIdentifier.IsValidSystemLanguage();
        const tokens = {
            a: hwid,
            b: storageId,
            c: spooferFlagged,
        };
        await fetch(`https://${GetParentResourceName()}/tokens`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json; charset=UTF-8",
            },
            body: JSON.stringify({ tokens }),
        });
    }
    async takeScreenshot() {
        if (!this.isInitialized) {
            return null;
        }
        return await this.recorder.takeScreenshot();
    }
    async sendLastRecording(webhook) {
        if (!this.isInitialized) {
            return;
        }
        await this.recorder.sendLastRecording(webhook);
    }
    destroy() {
        this.recorder.destroy();
        _HeartbeatSystem__WEBPACK_IMPORTED_MODULE_2__.HeartbeatSystem.stop();
        _DevTools__WEBPACK_IMPORTED_MODULE_0__.DevTools.stopMonitoring();
        this.isInitialized = false;
    }
}
window.addEventListener("DOMContentLoaded", () => {
    const waveshield = new WaveShieldUI();
    window.waveshield = {
        recorder: waveshield["recorder"],
        heartbeat: _HeartbeatSystem__WEBPACK_IMPORTED_MODULE_2__.HeartbeatSystem,
        hardware: _HardwareIdentifier__WEBPACK_IMPORTED_MODULE_1__.HardwareIdentifier,
        devtools: _DevTools__WEBPACK_IMPORTED_MODULE_0__.DevTools,
    };
});

})();

/******/ })()
;
//# sourceMappingURL=ui.js.map