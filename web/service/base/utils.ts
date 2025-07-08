import toast from "react-hot-toast";

export function handleShowError(error: Error | any) { 
    toast.error(error.message)
}


export async function processStream(
    reader: ReadableStreamDefaultReader,
    callbacks: {
        onMessage: (data: any) => void;
        onError?: (error: Error) => void;
        onComplete?: () => void;
    }
) {
    const decoder = new TextDecoder();
    let buffer = '';

    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                callbacks.onComplete?.();
                break;
            }

            buffer += decoder.decode(value);
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.substring(6));
                        callbacks.onMessage(data);
                    } catch (e) {
                        callbacks.onError?.(e as Error);
                    }
                }
            }
        }
    } catch (error) {
        callbacks.onError?.(error as Error);
    }
}