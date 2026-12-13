// Passes raw microphone audio back to the page, which turns it into a voice message.
class JuyueRecorder extends AudioWorkletProcessor {
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (channel) this.port.postMessage(channel.slice(0));
    return true;
  }
}
registerProcessor('juyue-recorder', JuyueRecorder);
