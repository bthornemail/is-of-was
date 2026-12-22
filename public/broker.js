// Derived labels for "God [Is|Of|Was] [K_k|K_u|U_k|U_u]?"
const VariantModel = {
	tense: 'Is',       // 'Is' (Square) | 'Of' (Triangle) | 'Was' (0-Sphere {c-r, c+r})
	quadrant: 'K_k',   // 'K_k' | 'K_u' | 'U_k' | 'U_u'
	step: 1,           // 1..5 ('First' .. 'Fifth' -> digits of 1/41 = 02439)

	// Map cardinal directions to the 4 knowledge quadrants & Dali-Cross arms
	cardinalMap: {
		North: { quad: 'K_k', arm: 'Uu', desc: 'Known Knowns (1,1)' },
		East: { quad: 'K_u', arm: 'Rr', desc: 'Known Unknowns (1,0)' },
		West: { quad: 'U_k', arm: 'Ll', desc: 'Unknown Knowns (0,1)' },
		South: { quad: 'U_u', arm: 'Dd', desc: 'Unknown Unknowns (0,0)' },
	},

	// Map tense variant to geometry & 10000168100000000n carry state
	tenseMap: {
		Was: { shape: '0-Sphere {c-r, c+r}', carry: 'n-1 (1680)', base: 10000168099999999n },
		Is: { shape: 'Square (4-Quadrant)', carry: 'n   (1681)', base: 10000168100000000n },
		Of: { shape: 'Triangle (3-Rank)', carry: 'n+1 (1682)', base: 10000168200000000n },
	},

	// Compute current derived title & telemetry from UI state
	derive() {
		const tInfo = this.tenseMap[this.tense];
		const repetend41 = ['0', '2', '4', '3', '9']; // 5-digit period of 1/41
		const digit = repetend41[(this.step - 1) % 5];

		return {
			headline: `God ${this.tense} ${this.quadrant}?`,
			geometry: tInfo.shape,
			hinge: tInfo.carry,
			sentinel: (tInfo.base + BigInt(this.step - 1)).toString(),
			stepDigit: `Step ${this.step}/5 (1/41 digit=${digit})`,
		};
	},

	// Update DOM heading and status badge cleanly
	renderUI() {
		const d = this.derive();
		const h1 = document.querySelector('h1');
		if (h1) h1.textContent = d.headline;

		const status = document.getElementById('status-line') || document.querySelector('p');
		if (status) {
			status.textContent = `${d.geometry} | ${d.hinge} | ${d.stepDigit} | ${d.sentinel}`;
		}
	}
};


class Broker {
	logMessage(msg) {
		const item = document.createElement('li');
		item.textContent = msg;
		this.messagesElement.appendChild(item);
		window.scrollTo(0, document.body.scrollHeight);
	}
	callMessage(msg, topic) {
		this.socket.emit('bind', 'hello', 'world');
		this.socket.emit('apply', 1, '2', { 3: '4', 5: Uint8Array.from([6]) });
	}
	requestMessage() {
		this.socket.timeout(5000).emit('request', { foo: 'bar' }, 'baz', (err, response) => {
			if (err) {
				// the server did not acknowledge the event in the given delay
			} else {
				console.log(response.status); // 'ok'
			}
		});
	}

	constructor(socket, messagesElement) {
		this.messages = [];
		this.messagesElement = messagesElement;
		this.socket = socket
		socket.on('message', this.logMessage);

		socket.on('bind', (arg1, arg2) => {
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
new Broker(socket, messagesElement)
