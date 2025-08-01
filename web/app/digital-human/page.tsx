'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { GenerateVideoResponse, VideoStatusResponse } from '@/type/heygen';

interface Avatar {
    avatar_id: string;
    avatar_name: string;
    gender: string;
    preview_image_url: string;
}

interface Voice {
    voice_id: string;
    language: string;
    gender: string;
    name: string;
    preview_audio: string;
}

const DigitalHumanPage = () => {
    // 可选：支持用户选择avatar/voice
    const [avatars, setAvatars] = useState<Avatar[]>([]);
    const [voices, setVoices] = useState<Voice[]>([]);
    const [selectedAvatar, setSelectedAvatar] = useState<string>('');
    const [selectedVoice, setSelectedVoice] = useState<string>('');
    const [videoText, setVideoText] = useState<string>(''); // 智能体返回的文本

    const [dimension, setDimension] = useState({ width: 1280, height: 720 });
    const [videoId, setVideoId] = useState('');
    const [videoStatus, setVideoStatus] = useState('');
    const [videoUrl, setVideoUrl] = useState('');

    // 获取avatar和voice列表
    useEffect(() => {
        axios.get<{ avatars: Avatar[] }>('/heygen/avatars').then(res => {
            setAvatars(res.data.avatars || []);
            if (res.data.avatars && res.data.avatars[0]) setSelectedAvatar(res.data.avatars[0].avatar_id);
        }).catch(console.error);

        axios.get<{ voices: Voice[] }>('/heygen/voices').then(res => {
            setVoices(res.data.voices || []);
            if (res.data.voices && res.data.voices[0]) setSelectedVoice(res.data.voices[0].voice_id);
        }).catch(console.error);
    }, []);

    // 外部：可以通过props或context把智能体文本传给videoText，这里用输入框模拟
    // 实际项目可删掉输入框，直接赋值
    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setVideoText(e.target.value);
    };

    const handleGenerateVideo = async () => {
        if (!selectedAvatar || !selectedVoice || !videoText) {
            alert('请选择数字人和声音，并填写文本');
            return;
        }
        try {
            const response = await axios.post<GenerateVideoResponse>(
                '/heygen/generate-video',
                {
                    video_inputs: [
                        {
                            character: {
                                type: 'avatar',
                                avatar_id: selectedAvatar,
                                avatar_style: 'normal',
                            },
                            voice: {
                                type: 'text',
                                input_text: videoText,
                                voice_id: selectedVoice,
                                // speed/pitch可加
                            },
                            background: {
                                type: 'color',
                                value: '#008000',
                            },
                        },
                    ],
                    dimension,
                }
            );
            setVideoId(response.data.video_id);
            pollVideoStatus(response.data.video_id);
        } catch (error) {
            console.error('Generate video error:', error);
        }
    };

    const pollVideoStatus = async (videoId: string) => {
        let polling = true;
        setVideoStatus('waiting');
        setVideoUrl('');
        while (polling) {
            try {
                const response = await axios.get<VideoStatusResponse>(
                    '/heygen/video-status',
                    { params: { video_id: videoId } }
                );
                setVideoStatus(response.data.status);
                if (response.data.status === 'completed') {
                    setVideoUrl(response.data.video_url || '');
                    polling = false;
                    break;
                }
                if (response.data.status === 'failed') {
                    polling = false;
                    alert('视频生成失败');
                    break;
                }
                await new Promise((r) => setTimeout(r, 4000)); // 4秒轮询
            } catch (error) {
                console.error('Poll video status error:', error);
                polling = false;
            }
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">HeyGen 数字人视频生成</h1>
            <div className="flex flex-row mb-4 gap-5">
                <div>
                    <label className="block mb-1 font-semibold">选择数字人</label>
                    <select
                        value={selectedAvatar}
                        onChange={e => setSelectedAvatar(e.target.value)}
                        className="border rounded px-2 py-1"
                    >
                        {avatars.map(a => (
                            <option key={a.avatar_id} value={a.avatar_id}>
                                {a.avatar_name}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block mb-1 font-semibold">选择声音</label>
                    <select
                        value={selectedVoice}
                        onChange={e => setSelectedVoice(e.target.value)}
                        className="border rounded px-2 py-1"
                    >
                        {voices.map(v => (
                            <option key={v.voice_id} value={v.voice_id}>
                                {v.name}（{v.language}）
                            </option>
                        ))}
                    </select>
                </div>
            </div>
            <div className="mb-4">
                <label className="block mb-1 font-semibold">视频文本（来自智能体）</label>
                <textarea
                    className="border rounded w-full p-2"
                    rows={4}
                    value={videoText}
                    onChange={handleTextChange}
                    placeholder="这里应该由智能体自动传入"
                />
            </div>
            <button
                onClick={handleGenerateVideo}
                className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
            >
                生成视频
            </button>

            {videoId && (
                <div className="mb-4">
                    <p>视频 ID: {videoId}</p>
                    <p>状态: {videoStatus}</p>
                </div>
            )}

            {videoUrl && (
                <div>
                    <video
                        controls
                        src={videoUrl}
                        className="w-full max-w-xl border rounded"
                    />
                    <a
                        href={videoUrl}
                        download="heygen-video.mp4"
                        className="block mt-2 text-blue-500 underline"
                    >
                        下载视频
                    </a>
                </div>
            )}
        </div>
    );
};

export default DigitalHumanPage;