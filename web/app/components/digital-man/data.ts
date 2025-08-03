export interface DigitalHuman {
    name: string;
    talking_photo_id: string;    
    voice_id: string;
    preview_img: string;         
    preview_video: string;       
}

export interface VideoEntry {
    videoId: string;
    videoUrl: string;
    thumbUrl: string;
}

export const humans: DigitalHuman[] = [
    {
        name: '教师 A ― 小凡',
        talking_photo_id: 'a10c913124524449a6520620c0b3722d',
        voice_id: '8a44173a27984487b3fa86e56004218c',
        preview_img:
            'https://files2.heygen.ai/avatar/v3/dfbe6b834b3e43aeaf93279b538a3c0f/full/2.2/raw_preview_image.webp',
        preview_video:
            'https://files2.heygen.ai/avatar/v3/dfbe6b834b3e43aeaf93279b538a3c0f/full/2.2/preview_video_target.mp4',
    },
    {
        name: '教师 B ― Li Han',
        talking_photo_id: '09e082736c4d4de99d824288785ac193',
        voice_id: 'c516bd553fd2402e9b1696b5e5bde910',
        preview_img:
            'https://files2.heygen.ai/avatar/v3/a5cd689017404340ab3ab2509287a8d9/full/2.2/raw_preview_image.webp',
        preview_video:
            'https://files2.heygen.ai/avatar/v3/a5cd689017404340ab3ab2509287a8d9/full/2.2/preview_video_target.mp4',
    },
    {
        name: '教师 C ― Yunae',
        talking_photo_id: 'd5b7e00176824ad2b8ddf8925df99dc2',
        voice_id: '00c8fd447ad7480ab1785825978a2215',
        preview_img:
            'https://files2.heygen.ai/avatar/v3/d5b7e00176824ad2b8ddf8925df99dc2/full/2.2/preview_target.webp',
        preview_video:
            'https://files2.heygen.ai/avatar/v3/d5b7e00176824ad2b8ddf8925df99dc2/full/2.2/preview_video_target.mp4',
    },
];

// 页面首次展示两条预制视频（使用提供的实际URL）
export const preloadedVideos: VideoEntry[] = [
    {
        videoId: '0f3eec1ef94e4f9284b57f3b7a5b9e7f',
        videoUrl: 'https://files2.heygen.ai/aws_pacific/avatar_tmp/1173e63ad54542c69aef6e4f17056a76/vnU38Y9praJzxrMZdqd2ACucAQMmTxSZs/0f3eec1ef94e4f9284b57f3b7a5b9e7f.mp4?Expires=1754822697&Signature=MasI47dl42x5KdDF8f9EzqkBJJm3hUWRiS8XnRy0iGgfV82UvBAXsTPTjPVIS5~IfxkmH8XxoJX-URlr9mSBH8PoTqrnJsn~3Yiskvbt-MsX3Ftuvdd0dbMeRrgeLDfNEpbUuf5222wXcde3VzJpBrlSbUwBkw6Jm1yFcqV1iSkc-SIIvdpuIs2ex7~7VekCdDeWYITNLeg3bS51TO6-YN7FdJej3jVuYteyYmxRg4FpPc6vh3Da~umlICJrIX46RANfY4vP1dXbImvJyib4jEIQZt1PQGDClAHq9Co6qAKAcdk49pGLDihrOrzwz92QnwE8xhm1djjr~7uT9X1fog__&Key-Pair-Id=K38HBHX5LX3X2H',
        thumbUrl: 'https://files2.heygen.ai/aws_pacific/avatar_tmp/1173e63ad54542c69aef6e4f17056a76/vnU38Y9praJzxrMZdqd2ACucAQMmTxSZs/0f3eec1ef94e4f9284b57f3b7a5b9e7f.jpeg?Expires=1754825195&Signature=MFoRs0UeCXKarLUVPJr2bVJkhG~WXA-P47WAw-pMZ7KdHY-tPkpOJOu8B3l2ROm7wrPs6IxUZLxYt13Y7Qq00mi9QQTUUAy3R6skDoP~JPvQawArWhKmnz8-IEkD3o8VU2gjiCIOcRqm9k~8GZn4LkppA6ei8lRAJrvGn6jsrQ3n~Gi3V3vUuiAlNqtkXa88D8V8Nj0kZDIBTEqOm-ea4xKfF~txave4duJ3Vb7PuPah4VfeP3RN7JR5dBfLDdggrqHf-vxadAbV5-KweyUk0dHePAyzCcsBXzIPBAt9om0s-l07oG9nRF08P~Ku5U-g~~GSV5RUSaiYsjMrjkcEQg__&Key-Pair-Id=K38HBHX5LX3X2H',
    },
    {
        videoId: '422d238e60e343acb96d730bf1b2e356',
        videoUrl: 'https://files2.heygen.ai/aws_pacific/avatar_tmp/1173e63ad54542c69aef6e4f17056a76/v2Z6La928zsJhUOaRwxHSxTCl5GJZ0zUT/422d238e60e343acb96d730bf1b2e356.mp4?Expires=1754824434&Signature=VZeh-jiaolJbUaV~PnucwTAKtQWwi21N-MP7BF9YvH9SspqoWRE0FVWc0t8-tglChuFNRC3IoEBmsb5yS0C01gQIDto2k19rkGmzGIg~7WGi-bpoxvNjUPxJ0FSjgFjTyt4bEgks62YvkPN7SulcEeYgSsAK6WYzahrHCyAgELBSKi9xMbrLGbKbCaNumv-ZqychWwqCe-9sWBEEoe4KhnMxsLVkvFiaVMNV1BQcuIYfUcJ3qVBAQ3-89rgg921dDaHXaLg~VNnoT8SzpBwdFlkKFyMGRUOYLcJF17Hf66Cv117WkH3qeRdbamFGoS3E-bS95Q4QP4oj1zRTVPG3Ww__&Key-Pair-Id=K38HBHX5LX3X2H',
        thumbUrl: 'https://files2.heygen.ai/aws_pacific/avatar_tmp/1173e63ad54542c69aef6e4f17056a76/v2Z6La928zsJhUOaRwxHSxTCl5GJZ0zUT/422d238e60e343acb96d730bf1b2e356.jpeg?Expires=1754825147&Signature=VqYkM-1BeXvA7v0jHbKJmL~jMKBhrKCdWOR38rDCKf0On1ioJmiCTyWK62IzvVzjL4QWaQx1MdyvxxoR45~btsFgkrzK0gBSCWrEKFwhrmkIKyrmPxJUzdY3QqHMUA6P60LAKMG7BY1-pxjJPbK55ZySQcxaV~XgyG7cqltbvId3cP~2OTFHyCpAO7k7We19IDL4Eh~WrQNczg7qSD0r6sRnMLXuyGLiN2AmPDRmQnSneGbd4JvLy9fgtvcSN4uPfEb0sAI~XB9pJcxym8NENsOQ2NkcXzjdtABwptfi9GdFunvf~PZEKzzTbhO8YiLF2nB14fhyZQeziVj2a9uWmQ__&Key-Pair-Id=K38HBHX5LX3X2H',
    },
    // 保留第三个视频作为生成视频时的备用
    {
        videoId: '3e3acde674ea4973895325e3adc59db8',
        videoUrl: 'https://files2.heygen.ai/aws_pacific/avatar_tmp/1173e63ad54542c69aef6e4f17056a76/v8BfJ0eYDPiUKA9wAJn7FRjfmS2Yqco5q/3e3acde674ea4973895325e3adc59db8.mp4?Expires=1754825002&Signature=TawzJuoa3o5Xnt2M8LJp0-pPQ2MrCCjG-Og-Q0P4mvJSNKsv89UW-8z9cZGm63w7LOpQhzOqIcQorRI4MKqd87of4JgmAD609U9u~MG7MVfrx46DUhEk0a-KVEqz4l9xCgnCzDgWF98Nl~sXo9qxYp~~iEZSRDHoARRGGM1Eqr5qQVcMi9z0KFGJBMfv-FI9E9hLqLKfEmjfPxyK7Mqb~YI9MX8mCRKu-KBQhyFSt1fPVDJMDUQ3kAciuJxwCDKSfePXG35SoGk8hw-VDz8UnH3qjjdLaHEbWhqEHnPXNHFd3geZweM7s~kx65sGYS04KbUAIH2HUwUbOeSap0M5KA__&Key-Pair-Id=K38HBHX5LX3X2H',
        thumbUrl: 'https://files2.heygen.ai/prod/video/3e3acde674ea4973895325e3adc59db8/thumbnail.png?Expires=1754825002&Signature=Gnk0Nxnhmwlc4R7B-C53KNXf47HsYArre-XVf3ncpkNgvdmbCFFs~Nv7CIZnZWtFrnluf0mSTns1DclZAOMjTrAS7u27AMF~OcJ3dsbvHSTZL-bwT2ru9zmtTQPSDTptt-N6dSgP1TMsuL4gt~8BLouVTB9OAN8p6CfQlypyZzQGocnVVIbtLbKmo-HvGD5T5INrHJY9CBhZcyh2RXiwTNqpWT6XLlP2x-AqY7nrsbEtfGhcHaz0qPMKGV~XNTWwq-lyUf4Dmac1t9RY3W7XZlW9toZs-1zquLyN4JB5lHlaL5ZmnEpXA-LIhjKu0aKhP9-aXK77RV35LWixUlPWxg__&Key-Pair-Id=K38HBHX5LX3X2H',
    },
];




