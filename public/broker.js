class Broker {
    logMessage(msg){
	const item = document.createElement('li');
	item.textContent = msg;
	this.messagesElement.appendChild(item);
	window.scrollTo(0, document.body.scrollHeight);
    }
    callMessage(msg,topic){
	this.socket.emit('bind', 'hello','world');
	this.socket.emit('apply', 1, '2', { 3: '4', 5: Uint8Array.from([6]) });
    }
    requestMessage(){
	this.socket.timeout(5000).emit('request', { foo: 'bar' }, 'baz', (err, response) => {
	    if (err) {
		// the server did not acknowledge the event in the given delay
	    } else {
		console.log(response.status); // 'ok'
	    }
	});
    }
    
    constructor(socket,messagesElement){
	this.messages = [];
	this.messagesElement = messagesElement;
	this.socket = socket
	socket.on('message', this.logMessage);
	
	socket.on('bind', (arg1,arg2) => {
	    console.log(arg1);
	    console.log(arg2);
	    
	    this.logMessage(arg1)
	    this.logMessage(arg2)
	});
	socket.on('apply', (arg1, arg2, arg3) => {
	    console.log(arg1); // 1
	    console.log(arg2); // '2'
	    console.log(arg3); // { 3: '4', 5: ArrayBuffer (1) [ 6 ] }
	    this.logMessage(arg1)
	    this.logMessage(arg2)
	    this.logMessage(arg3)
	});
	
	socket.on('request', (arg1, arg2, callback) => {
	    console.log(arg1); // { foo: 'bar' }
	    console.log(arg2); // 'baz'
	    
	    this.logMessage(arg1)
	    this.logMessage(arg2)
	    callback({
		status: 'ok'
	    });
	});
    }
}

const socket = io();
const messagesElement = document.querySelector('#messages');
new Broker(socket,messagesElement)
