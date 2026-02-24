'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

export default function Home() {
  /* TODO: Add state variables */
  const [ready, setReady] = useState(null);
  const [result, setResult] = useState(null);

  const [value, setValue] = useState('')
  
  // Create a reference to the worker object.
  const worker = useRef<Worker>(null);

  // We use the `useEffect` hook to set up the worker as soon as the `App` component is mounted.
  useEffect(() => {
    if (!worker.current) {
      // Create the worker if it does not yet exist.
      worker.current = new Worker(new URL('./worker.js', import.meta.url), {
        type: 'module'
      });
    }

    // Create a callback function for messages from the worker thread.
    const onMessageReceived = (e) => { /* TODO: See below */
    console.log('eee',e)
      switch (e.data.status) {
        case "initiate":
          setReady(false);
          break;
        case "ready":
          setReady(true);
          break;
        case "complete":
          // 获取音频数据和采样率
          const { audio, sampling_rate } = e.data.output;

          // 创建 AudioContext
          const audioContext = new AudioContext();

          // 创建 AudioBuffer
          const audioBuffer = audioContext.createBuffer(1, audio.length, sampling_rate);

          // 将 Float32Array 数据复制到 AudioBuffer
          audioBuffer.copyToChannel(audio, 0);

          // 创建 AudioBufferSourceNode
          const source = audioContext.createBufferSource();
          source.buffer = audioBuffer;

          // 连接到 AudioContext 的输出
          source.connect(audioContext.destination);

          // 播放音频
          source.start();

          // setResult(e.data.output[0]);
          break;
      }
    };

    // Attach the callback function as an event listener.
    worker.current.addEventListener('message', onMessageReceived);

    // Define a cleanup function for when the component is unmounted.
    return () => worker.current?.removeEventListener('message', onMessageReceived);
  });

  const classify = useCallback((text) => {
    if (worker.current) {
      worker.current.postMessage({ text });
    }
  }, []);

  return ( <main className="flex min-h-screen flex-col items-center justify-center p-12">
  <h1 className="text-5xl font-bold mb-2 text-center">Transformers.js</h1>
  <h2 className="text-2xl mb-4 text-center">Next.js template</h2>

  <input
    className="w-full max-w-xs p-2 border border-gray-300 rounded mb-4"
    type="text"
    placeholder="Enter text here"
    onInput={(e) => {
      setValue(e.target.value);
    }}
    value={value}
  />
  <button onClick={() => {
    console.log('v', value);
    classify(value)
  }}>
    播放
  </button>

  {ready !== null && (
    <pre className="bg-gray-100 p-2 rounded">
      {!ready || !result ? "Loading..." : JSON.stringify(result, null, 2)}
    </pre>
  )}
</main> )
}