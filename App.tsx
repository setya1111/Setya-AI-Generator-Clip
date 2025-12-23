
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AppStep, VideoClip, EditorConfig } from './types';
import { analyzeVideoForClips } from './services/geminiService';

// Components
const StepIndicator = ({ currentStep }: { currentStep: AppStep }) => {
  const steps = [AppStep.UPLOAD, AppStep.PROCESSING, AppStep.SELECT_CLIP, AppStep.EDITOR, AppStep.EXPORTING];
  return (
    <div className="flex items-center justify-center space-x-4 py-8">
      {steps.map((step, idx) => (
        <React.Fragment key={step}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${steps.indexOf(currentStep) >= idx ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
            {idx + 1}
          </div>
          {idx < steps.length - 1 && <div className={`h-px w-8 ${steps.indexOf(currentStep) > idx ? 'bg-indigo-600' : 'bg-zinc-800'}`} />}
        </React.Fragment>
      ))}
    </div>
  );
};

export default function App() {
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [clips, setClips] = useState<VideoClip[]>([]);
  const [selectedClip, setSelectedClip] = useState<VideoClip | null>(null);
  const [editorConfig, setEditorConfig] = useState<EditorConfig>({
    style: 'Bold Viral',
    autoZoom: true,
    showEmojis: true,
    language: 'id'
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
      setStep(AppStep.PROCESSING);
    }
  };

  useEffect(() => {
    if (step === AppStep.PROCESSING && videoFile) {
      const process = async () => {
        // In a real app, we'd extract audio or frames. Here we simulate analysis with duration metadata.
        // We'll wait for the video to load to get duration.
        const tempVideo = document.createElement('video');
        tempVideo.src = videoUrl;
        tempVideo.onloadedmetadata = async () => {
          const results = await analyzeVideoForClips(videoFile.name, tempVideo.duration);
          setClips(results);
          setStep(AppStep.SELECT_CLIP);
        };
      };
      process();
    }
  }, [step, videoFile, videoUrl]);

  const renderCurrentStep = () => {
    switch (step) {
      case AppStep.UPLOAD:
        return (
          <div className="max-w-xl mx-auto text-center py-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="mb-8 inline-block p-4 bg-indigo-500/10 rounded-3xl">
              <svg className="w-16 h-16 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-5xl font-extrabold mb-4 tracking-tight">ViralClip <span className="gradient-text">AI</span></h1>
            <p className="text-zinc-400 text-lg mb-12">Ubah video panjang jadi konten TikTok & Shorts viral hanya dengan satu klik.</p>
            
            <label className="group relative block cursor-pointer">
              <div className="glass rounded-3xl p-12 border-dashed border-2 border-zinc-700 group-hover:border-indigo-500 transition-all duration-300">
                <p className="text-xl font-semibold mb-2">Upload Video Kamu</p>
                <p className="text-zinc-500 text-sm">MP4, MOV atau AVI (Max 500MB)</p>
                <input type="file" accept="video/*" className="hidden" onChange={handleFileUpload} />
              </div>
            </label>
            
            <div className="mt-12 grid grid-cols-3 gap-4 text-xs font-semibold uppercase tracking-widest text-zinc-500">
              <div>Auto Subtitle</div>
              <div>Face Centering</div>
              <div>Viral Detection</div>
            </div>
          </div>
        );

      case AppStep.PROCESSING:
        return (
          <div className="max-w-xl mx-auto text-center py-32">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Sedang Menganalisis Video...</h2>
            <p className="text-zinc-500">Mencari momen-momen paling menarik untuk konten kamu.</p>
            <div className="mt-8 space-y-2 max-w-xs mx-auto text-left text-sm text-zinc-600">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>Mendeteksi emosi & intonasi</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse delay-150" />
                <span>Membuat subtitle otomatis</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse delay-300" />
                <span>Optimalisasi face-tracking</span>
              </div>
            </div>
          </div>
        );

      case AppStep.SELECT_CLIP:
        return (
          <div className="max-w-6xl mx-auto py-8">
            <h2 className="text-3xl font-bold mb-8 text-center">Pilih Clip Viral Kamu</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {clips.map((clip) => (
                <div 
                  key={clip.id} 
                  className="glass rounded-3xl overflow-hidden hover:ring-2 ring-indigo-500 transition-all cursor-pointer group"
                  onClick={() => { setSelectedClip(clip); setStep(AppStep.EDITOR); }}
                >
                  <div className="aspect-[9/16] bg-zinc-900 flex items-center justify-center relative">
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs font-bold border border-white/10">
                      {Math.floor(clip.endTime - clip.startTime)} Detik
                    </div>
                    <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold ${clip.viralityScore === 'High' ? 'bg-green-500' : 'bg-yellow-500'} text-black`}>
                      Potential: {clip.viralityScore}
                    </div>
                    <svg className="w-12 h-12 text-zinc-700 group-hover:text-indigo-500 transition-colors" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-lg mb-1">{clip.title}</h3>
                    <p className="text-zinc-500 text-sm line-clamp-2">{clip.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case AppStep.EDITOR:
        return <VideoEditor clip={selectedClip!} videoUrl={videoUrl} onBack={() => setStep(AppStep.SELECT_CLIP)} config={editorConfig} setConfig={setEditorConfig} onExport={() => setStep(AppStep.EXPORTING)} />;

      case AppStep.EXPORTING:
        return <ExportView onReset={() => setStep(AppStep.UPLOAD)} />;
    }
  };

  return (
    <div className="min-h-screen pb-20 px-4">
      <nav className="flex justify-between items-center py-6 max-w-7xl mx-auto">
        <div className="flex items-center space-x-2 font-black text-2xl tracking-tighter">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">V</div>
          <span>VIRALCLIP</span>
        </div>
        <div className="hidden md:flex space-x-6 text-sm font-medium text-zinc-400">
          <a href="#" className="hover:text-white transition-colors">How it works</a>
          <a href="#" className="hover:text-white transition-colors">Templates</a>
          <a href="#" className="hover:text-white transition-colors">Pricing</a>
        </div>
        <button className="bg-white text-black px-6 py-2 rounded-full text-sm font-bold hover:bg-zinc-200 transition-all">
          Join Community
        </button>
      </nav>

      <StepIndicator currentStep={step} />
      {renderCurrentStep()}
    </div>
  );
}

interface EditorProps {
  clip: VideoClip;
  videoUrl: string;
  onBack: () => void;
  onExport: () => void;
  config: EditorConfig;
  setConfig: (c: EditorConfig) => void;
}

const VideoEditor = ({ clip, videoUrl, onBack, onExport, config, setConfig }: EditorProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(clip.startTime);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = clip.startTime;
    
    const handleTimeUpdate = () => {
      if (video.currentTime >= clip.endTime) {
        video.pause();
        video.currentTime = clip.startTime;
        setIsPlaying(false);
      }
      setCurrentTime(video.currentTime);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, [clip]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const render = () => {
      // 9:16 aspect ratio logic
      const targetWidth = 1080;
      const targetHeight = 1920;
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const videoWidth = video.videoWidth;
      const videoHeight = video.videoHeight;
      const videoAspect = videoWidth / videoHeight;

      // Vertical centering: assuming subject is in the center
      let drawWidth, drawHeight, offsetX, offsetY;

      // Always fill height for 9:16
      drawHeight = targetHeight;
      drawWidth = drawHeight * videoAspect;
      offsetX = (targetWidth - drawWidth) / 2;
      offsetY = 0;

      // Draw Video Background
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);

      // Subtitles
      const currentRelativeTime = video.currentTime;
      const activeWord = clip.subtitles.find(s => currentRelativeTime >= clip.startTime + s.start && currentRelativeTime <= clip.startTime + s.end);

      if (activeWord) {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        if (config.style === 'Bold Viral') {
          ctx.font = "900 80px 'Plus Jakarta Sans'";
          ctx.fillStyle = activeWord.highlight ? "#fbbf24" : "#ffffff";
          ctx.strokeStyle = "black";
          ctx.lineWidth = 12;
          ctx.strokeText(activeWord.text.toUpperCase(), targetWidth / 2, targetHeight * 0.75);
          ctx.fillText(activeWord.text.toUpperCase(), targetWidth / 2, targetHeight * 0.75);
        } else if (config.style === 'Clean') {
          ctx.font = "600 60px 'Plus Jakarta Sans'";
          ctx.fillStyle = "#ffffff";
          ctx.fillText(activeWord.text, targetWidth / 2, targetHeight * 0.8);
        }
      }

      // Emojis
      if (config.showEmojis) {
        const activeEmoji = clip.emojis.find(e => Math.abs(currentRelativeTime - (clip.startTime + e.time)) < 0.5);
        if (activeEmoji) {
          ctx.font = "120px serif";
          ctx.fillText(activeEmoji.emoji, targetWidth / 2, targetHeight * 0.4);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [config, clip]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
      {/* Sidebar Controls */}
      <div className="w-full lg:w-80 space-y-6">
        <button onClick={onBack} className="flex items-center space-x-2 text-zinc-400 hover:text-white mb-4">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          <span>Kembali</span>
        </button>

        <div className="glass rounded-3xl p-6">
          <h3 className="font-bold mb-4 flex items-center space-x-2">
            <svg className="w-4 h-4 text-indigo-500" fill="currentColor" viewBox="0 0 20 20"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
            <span>Style Subtitle</span>
          </h3>
          <div className="space-y-2">
            {['Bold Viral', 'Clean', 'Podcast'].map((s: any) => (
              <button 
                key={s}
                onClick={() => setConfig({ ...config, style: s })}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all ${config.style === s ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <h3 className="font-bold mb-4">Smart Options</h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-zinc-400 text-sm">Auto Zoom</span>
              <input type="checkbox" checked={config.autoZoom} onChange={(e) => setConfig({...config, autoZoom: e.target.checked})} className="w-10 h-5 bg-zinc-700 rounded-full appearance-none checked:bg-indigo-600 transition-colors relative after:content-[''] after:absolute after:top-1 after:left-1 after:w-3 after:h-3 after:bg-white after:rounded-full after:transition-all checked:after:translate-x-5" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-zinc-400 text-sm">Emoji Layer</span>
              <input type="checkbox" checked={config.showEmojis} onChange={(e) => setConfig({...config, showEmojis: e.target.checked})} className="w-10 h-5 bg-zinc-700 rounded-full appearance-none checked:bg-indigo-600 transition-colors relative after:content-[''] after:absolute after:top-1 after:left-1 after:w-3 after:h-3 after:bg-white after:rounded-full after:transition-all checked:after:translate-x-5" />
            </label>
          </div>
        </div>

        <button onClick={onExport} className="w-full py-4 bg-indigo-600 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center space-x-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          <span>Export Video (1080p)</span>
        </button>
      </div>

      {/* Main Preview */}
      <div className="flex-1 flex flex-col items-center">
        <div className="relative aspect-[9/16] h-[70vh] glass rounded-3xl overflow-hidden shadow-2xl group">
          <video ref={videoRef} src={videoUrl} className="hidden" muted />
          <canvas ref={canvasRef} className="w-full h-full object-contain" />
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={togglePlay} className="p-6 bg-white/20 backdrop-blur rounded-full hover:bg-white/30 transition-all">
              {isPlaying ? (
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
              ) : (
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
              )}
            </button>
          </div>

          <div className="absolute bottom-6 left-6 right-6 flex items-center space-x-4">
             <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 transition-all duration-100" 
                  style={{ width: `${((currentTime - clip.startTime) / (clip.endTime - clip.startTime)) * 100}%` }} 
                />
             </div>
             <span className="text-[10px] font-bold text-white/60 tabular-nums">
               {Math.floor(currentTime - clip.startTime)}s / {Math.floor(clip.endTime - clip.startTime)}s
             </span>
          </div>
        </div>
        
        <div className="mt-8 flex space-x-4 w-full overflow-x-auto scrollbar-hide pb-4">
          {clip.subtitles.map((word, i) => (
             <div 
              key={i} 
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTime >= clip.startTime + word.start && currentTime <= clip.startTime + word.end ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-500 hover:text-zinc-300'}`}
              onClick={() => { if (videoRef.current) videoRef.current.currentTime = clip.startTime + word.start; }}
             >
               {word.text}
             </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ExportView = ({ onReset }: { onReset: () => void }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 2;
      });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-xl mx-auto text-center py-20">
      {progress < 100 ? (
        <div className="animate-in fade-in duration-500">
           <div className="w-20 h-20 bg-indigo-600/10 rounded-3xl flex items-center justify-center mx-auto mb-8 animate-bounce">
              <svg className="w-10 h-10 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
           </div>
           <h2 className="text-3xl font-extrabold mb-2 tracking-tight">Menyiapkan Video...</h2>
           <p className="text-zinc-500 mb-8">Sedang merender subtitle dan elemen visual (1080p Quality)</p>
           <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden mb-4">
              <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${progress}%` }} />
           </div>
           <span className="text-zinc-400 font-bold text-sm">{progress}% Complete</span>
        </div>
      ) : (
        <div className="animate-in zoom-in duration-500">
           <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
           </div>
           <h2 className="text-4xl font-extrabold mb-4 tracking-tight">Siap Viral! 🎉</h2>
           <p className="text-zinc-500 mb-12">Video kamu sudah siap di-upload ke TikTok, Reels, atau Shorts.</p>
           
           <div className="grid grid-cols-2 gap-4 mb-8">
              <button className="bg-indigo-600 py-4 rounded-2xl font-bold flex items-center justify-center space-x-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.89-.6-4.13-1.47-.13-.1-.24-.2-.35-.31V15a7.5 7.5 0 01-14.85 1.41c-.08-.39-.12-.78-.12-1.18 0-4.24 3.77-7.66 8.42-7.14V3.08c-1.22-.14-2.48-.17-3.71-.1v4.02c.08 0 .16 0 .24.01V.02h.04z" /></svg>
                <span>Download MP4</span>
              </button>
              <button onClick={onReset} className="bg-zinc-800 py-4 rounded-2xl font-bold border border-zinc-700">
                Buat Video Baru
              </button>
           </div>
        </div>
      )}
    </div>
  );
};
