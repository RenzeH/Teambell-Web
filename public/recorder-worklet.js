// 把麥克風的原始聲音傳回主執行緒，由網頁轉成語音留言。
class JuyueRecorder extends AudioWorkletProcessor {
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (channel) this.port.postMessage(channel.slice(0));
    return true;
  }
}
registerProcessor('juyue-recorder', JuyueRecorder);
