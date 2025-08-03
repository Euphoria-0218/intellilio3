"use client";
import React, { useState } from "react";
import { saveAs } from "file-saver";
import type { DigitalHuman, VideoEntry } from "./data";
import { humans, preloadedVideos } from "./data";
import {
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
    SelectValue,
} from "@/app/components/ui/select";
import { Button } from "@/app/components/ui/button";

export default function HeyGenDemoWidget({
    initialVideos = preloadedVideos.slice(0, 2),
}: { initialVideos?: VideoEntry[] }) {
    const [selectedHumanIdx, setSelectedHumanIdx] = useState(0);
    const [selectedVoiceIdx, setSelectedVoiceIdx] = useState(0);
    const [text, setText] = useState("");
    // 限制视频最大数量为3个
    const [videos, setVideos] = useState<VideoEntry[]>(
        initialVideos.slice(0, 3)
    );
    const [loading, setLoading] = useState(false);

    const voiceOptions = humans.map((h) => ({
        voice_id: h.voice_id,
        name: `${h.name}（声音）`,
    }));

    function handleGenerate() {
        if (!text.trim()) return;
        setLoading(true);

        setTimeout(() => {
            const newVideoIndex = videos.length % preloadedVideos.length;
            const newEntry: VideoEntry = {
                videoId: `demo-${Date.now()}`,
                videoUrl: preloadedVideos[newVideoIndex].videoUrl,
                thumbUrl: preloadedVideos[newVideoIndex].thumbUrl,
            };

            // 保持最多显示3个视频，新增时移除最旧的
            setVideos((prev) => {
                const newVideos = [newEntry, ...prev];
                return newVideos.slice(0, 3);
            });
            setText("");
            setLoading(false);
        }, 3000); // 3秒延迟
    }

    function handleDownload(videoUrl: string) {
        fetch(videoUrl)
            .then((r) => r.blob())
            .then((blob) => {
                const name = `${humans[selectedHumanIdx].name}-${Date.now()}.mp4`;
                saveAs(blob, name);
            })
            .catch(console.error);
    }

    return (
        <div className="max-w-md mx-auto p-6 bg-gray-900 text-white rounded-xl space-y-6">
            <h2 className=" text-2xl font-bold text-center">数字人演示</h2>
            <div className="flex gap-3">
                <Select
                    value={String(selectedHumanIdx)}
                    onValueChange={(v) => setSelectedHumanIdx(Number(v))}
                >
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="选择形象" />
                    </SelectTrigger>
                    <SelectContent>
                        {humans.map((h, i) => (
                            <SelectItem key={h.talking_photo_id} value={String(i)}>
                                {h.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select
                    value={String(selectedVoiceIdx)}
                    onValueChange={(v) => setSelectedVoiceIdx(Number(v))}
                >
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="选择声音" />
                    </SelectTrigger>
                    <SelectContent>
                        {voiceOptions.map((v, i) => (
                            <SelectItem key={v.voice_id} value={String(i)}>
                                {v.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <textarea
                rows={4}
                className="w-full bg-gray-700 p-3 rounded resize-none"
                placeholder="输入智能体回答内容..."
                value={text}
                onChange={(e) => setText(e.target.value)}
            />

            <Button onClick={handleGenerate} disabled={loading || !text.trim()} className="w-full">
                {loading ? "生成中…" : "生成视频"}
            </Button>

            <div className="grid grid-cols-3 gap-6">
                {videos.map((v) => (
                    <div key={v.videoId} className="flex flex-col items-center">
                        <div
                            onClick={() => window.open(v.videoUrl, "_blank")}
                            className="w-24 h-24 rounded-full overflow-hidden cursor-pointer border border-gray-600"
                        >
                            <img src={v.thumbUrl} alt="视频预览" className="w-full h-full object-cover" />
                        </div>
                        <button
                            className="mt-2 text-blue-300 underline text-sm"
                            onClick={() => handleDownload(v.videoUrl)}
                        >
                            下载
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}




