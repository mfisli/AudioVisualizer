import React, { useRef, useEffect, useState, useCallback } from 'react';
import { AMPLITUDE_MULTIPLIER, WAVE_PERIOD, SMOOTHING_WINDOW } from '../constants';

const AudioVisualizer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimeoutRef = useRef<number>(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.fftSize;
    const dataArray = new Uint8Array(bufferLength);
    
    const render = () => {
      analyser.getByteTimeDomainData(dataArray);
      
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw sine wave
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#00ff88';
      ctx.beginPath();
      
      // Smooth the data by averaging neighboring samples
      const smoothingWindow = SMOOTHING_WINDOW;
      const smoothedData: number[] = [];
      for (let i = 0; i < bufferLength; i++) {
        let sum = 0;
        let count = 0;
        for (let j = -smoothingWindow; j <= smoothingWindow; j++) {
          const idx = i + j;
          if (idx >= 0 && idx < bufferLength) {
            sum += dataArray[idx];
            count++;
          }
        }
        smoothedData.push(sum / count);
      }
      
      // Downsample for smoother curves
      const step = WAVE_PERIOD;
      const sliceWidth = canvas.width / (bufferLength / step);
      
      // Build array of points from smoothed data
      const points: { x: number; y: number }[] = [];
      const centerY = canvas.height / 2;
      for (let i = 0; i < bufferLength; i += step) {
        const v = smoothedData[i] / 128.0;
        const deviation = (v - 1) * centerY * AMPLITUDE_MULTIPLIER;
        const y = centerY + deviation;
        points.push({ x: (i / step) * sliceWidth, y });
      }
      
      // Draw smooth curve using quadratic bezier
      ctx.moveTo(points[0].x, points[0].y);
      
      for (let i = 1; i < points.length - 1; i++) {
        const midX = (points[i].x + points[i + 1].x) / 2;
        const midY = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
      }
      
      // Connect to the last point
      const last = points[points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      
      animationRef.current = requestAnimationFrame(render);
    };
    
    render();
  }, []);

  const startListening = async () => {
    try {
      setError(null);
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;
      
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      sourceRef.current.connect(analyserRef.current);
      
      setIsListening(true);
      draw();
    } catch (err) {
      setError('Microphone access denied. Please allow microphone access to use the visualizer.');
      console.error('Error accessing microphone:', err);
    }
  };

  const stopListening = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    
    if (sourceRef.current) {
      sourceRef.current.disconnect();
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    
    setIsListening(false);
    
    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const resize = () => {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
      };
      resize();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const resetHideTimer = useCallback(() => {
    setControlsVisible(true);
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    hideTimeoutRef.current = window.setTimeout(() => {
      setControlsVisible(false);
    }, 5000);
  }, []);

  useEffect(() => {
    resetHideTimer();
    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, [resetHideTimer]);

  return (
    <div className="visualizer-container" onMouseMove={resetHideTimer}>
      <canvas ref={canvasRef} className="visualizer-canvas" />
      
      {error && <p className="error-message">{error}</p>}
      
      <div className={`controls ${controlsVisible ? 'visible' : 'hidden'}`}>
        {!isListening ? (
          <button onClick={startListening} className="btn start">
            Start Listening
          </button>
        ) : (
          <button onClick={stopListening} className="btn stop">
            Stop
          </button>
        )}
      </div>
    </div>
  );
};

export default AudioVisualizer;
