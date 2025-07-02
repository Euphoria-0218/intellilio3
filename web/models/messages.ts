interface MessageFile {
    id: string;
    type: string; 
    url: string;
    belongs_to: "user" | "assistant"; 
    filename: string;
    mime_type: string;
    file?: File;
    size?: number;
    transfer_method?: 'local_file' | 'web_url';
}

interface RetrieverResource {
    position: number;
    dataset_id: string;
    dataset_name: string;
    document_id: string;
    document_name: string;
    segment_id: string;
    score: number;
    content: string;
}

interface Feedback {
    rating: "like" | "dislike" | null; // "like" or "dislike"
}

interface MessageInputs {
    [key: string]: any;
}

interface AgentThought {
    id?: string;
    message_id?: string;
    position: number;
    thought: string;
    observation: string;
    tool: string;
    tool_input: string;
    created_at?: number;
    message_files?: string[];
    file_id?: string;
    conversation_id?: string;
}

type Message = {
    id: string;
    conversation_id: string;
    agent_thoughts: AgentThought[];
    status:string;
    inputs: MessageInputs;
    parent_message_id:string;
    query: string;
    answer: string;
    message_files: MessageFile[];
    feedback: Feedback | null;
    retriever_resources: RetrieverResource[];
    created_at: Date;
};


export type {
    Message,
    MessageFile,
    RetrieverResource,
    Feedback,
    MessageInputs,
    AgentThought
};
