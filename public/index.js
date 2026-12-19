class Compiler {
    // Create a counter for Canvas A
    counter = 0;
    // Redraw Canvas A counter
    redrawCanvasA() {
	this.ctxA.clearRect(0, 0, this.canvasA.width, this.canvasA.height);
	this.ctxA.font = "24px Verdana";
	this.ctxA.textAlign = "center";
	this.ctxA.fillText(this.counter, this.canvasA.width / 2, this.canvasA.height / 2);
    }

    // This function creates heavy (blocking) work on a thread
    fibonacci(num) {
	if (num <= 1) {
	    return 1;
	}
	return this.fibonacci(num - 1) + this.fibonacci(num - 2);
    }

    // Call our Fibonacci function on the main thread
    slowMainThread() {
	this.fibonacci(42);
    }
    constructor(canvasA,canvasB){
	const ctxA = canvasA.getContext("2d");
	const canvasWidth = ctxA.width;
	const canvasHeight = ctxA.height;
	this.canvasA = canvasA;
	this.canvasB = canvasB;
	this.ctxA = ctxA;
	
	setInterval(() => {
	    this.redrawCanvasA();
	    this.counter++;
	}, 100);
    }
}
class Proxy {
    
    constructor(){
	const socket = io();
	socket.emit('hello', 'world');
	socket.emit('hello+', 1, '2', { 3: '4', 5: Uint8Array.from([6]) });
	socket.on('hello', (arg) => {
	    console.log(arg); // 'world'
	});
	socket.on('hello', (arg1, arg2, arg3) => {
	    console.log(arg1); // 1
	    console.log(arg2); // '2'
	    console.log(arg3); // { 3: '4', 5: ArrayBuffer (1) [ 6 ] }
	});

	socket.timeout(5000).emit('request', { foo: 'bar' }, 'baz', (err, response) => {
	    if (err) {
		// the server did not acknowledge the event in the given delay
	    } else {
		console.log(response.status); // 'ok'
	    }
	});
	socket.on('request', (arg1, arg2, callback) => {
	    console.log(arg1); // { foo: 'bar' }
	    console.log(arg2); // 'baz'
	    callback({
		status: 'ok'
	    });
	});
	const form = document.getElementById('form');
	const input = document.getElementById('message-input');
	const messages = document.getElementById('messages');

	form.addEventListener('submit', (e) => {
	    e.preventDefault();
	    if (input.value) {
		socket.emit('chat message', input.value);
		input.value = '';
	    }
	});

	socket.on('chat message', (msg) => {
	    const item = document.createElement('li');
	    item.textContent = msg;
	    messages.appendChild(item);
	    window.scrollTo(0, document.body.scrollHeight);
	});
    }
}

class Sequencer {
    constructor(){
	const audioContext = new AudioContext(); 
	// get the audio element
	const audioElement = document.querySelector("#context-audio");

	// pass it into the audio context
	const audioTrack = audioContext.createMediaElementSource(audioElement);
	audioTrack.connect(audioContext.destination);
	// Select our play button
	const playButton = document.querySelector("#context-button");

	playButton.addEventListener("click", () => {
	    // Check if context is in suspended state (autoplay policy)
	    if (audioContext.state === "suspended") {
		audioContext.resume();
	    }

	    // Play or pause track depending on state
	    if (playButton.dataset.playing === "false") {
		audioElement.play();
		playButton.dataset.playing = "true";
	    } else if (playButton.dataset.playing === "true") {
		audioElement.pause();
		playButton.dataset.playing = "false";
	    }
	});
	audioElement.addEventListener("ended", () => {
	    playButton.dataset.playing = "false";
	});
	const gainNode = audioContext.createGain();
	//	audioTrack.connect(gainNode).connect(audioContext.destination);
	const volumeControl = document.querySelector("#gain");

	volumeControl.addEventListener("input", () => {
	    gainNode.gain.value = volumeControl.value;
	});
	const pannerOptions = { pan: 0 };
	const panner = new StereoPannerNode(audioContext, pannerOptions);
	const pannerControl = document.querySelector("#panner");

	pannerControl.addEventListener("input", () => {
	    panner.pan.value = pannerControl.value;
	});
	audioTrack.connect(gainNode).connect(panner).connect(audioContext.destination);
    }
}

class Processor {
    addTrack(){
	let video = document.querySelector("video");
	let track = video.addTextTrack("captions", "Captions", "en");
	track.mode = "showing";
    }
    timerCallback() {
	if (this.video.paused || this.video.ended) {
	    return;
	}
	this.computeFrame();
	setTimeout(() => {
	    this.timerCallback();
	}, 0);
    };

    computeFrame(){
	this.ctx1.drawImage(this.video, 0, 0, this.width, this.height);
	const frame = this.ctx1.getImageData(0, 0, this.width, this.height);
	const data = frame.data;

	for (let i = 0; i < data.length; i += 4) {
	    const red = data[i + 0];
	    const green = data[i + 1];
	    const blue = data[i + 2];
	    if (green > 100 && red > 100 && blue < 43) {
		data[i + 3] = 0;
	    }
	}
	this.ctx2.putImageData(frame, 0, 0);
    }
    constructor(){
	console.log("Processor has loaded");
	const video = document.querySelector("#context-video");
	this.video = video;

	this.c1 = document.querySelector("#c1");
	this.ctx1 = this.c1.getContext("2d");

	this.c2 = document.querySelector("#c2");
	this.ctx2 = this.c2.getContext("2d");

	video.addEventListener("play", () => {
	    this.width = video.videoWidth / 2;
	    this.height = video.videoHeight / 2;
	    this.timerCallback();
	});
	video.addEventListener("play", () => {
	    const tracks = video.textTracks;

	    for (const track of tracks) {
		track.mode = "showing";
		console.log(track.cues);
	    }
	    //console.log(video.textTracks[0].cues);
	});
	
	video.addEventListener("loadeddata", () => {	
	    const {
		src,
		currentTime,
		duration,
		paused,
		muted,
		volume
	    }  = video;
	    console.log({
		src,
		currentTime,
		duration,
		paused,
		muted,
		volume
	    });
	});
    }
}



class Client {
	// Set up a worker thread to render Canvas B
    constructor(worker,sequencer,processr,compiler){
	// Use the OffscreenCanvas API and send to the worker thread
	const canvasWorker = compiler.canvasB.transferControlToOffscreen();
	worker.postMessage({ canvas: canvasWorker }, [canvasWorker]);

	// A 'slowDown' message we can catch in the worker to start heavy work
	function slowdownWorker() {
	    worker.postMessage("slowDown");
	}

    }
}

const canvasA  =  document.getElementById("main-control-canvas");
const canvasB  =  document.getElementById("worker-control-canvas");
const sequencer = new Sequencer();
const processr = new Processor();
const compiler = new Compiler(canvasA,canvasB);
const worker = new Worker("worker.js");
