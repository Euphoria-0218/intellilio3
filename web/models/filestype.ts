// chatinput 支持文件
export const defaultAcceptedFileTypes = 'image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.rtf,.py,.cpp,.h,.java,.js,.ts,.go,.rs,.sh,.php,.sql,.json,.yaml,.yml,.xml,.conf,.cfg,.ini,.env,.md,.html,.htm,.tex,.log,.dat,.dump,.bib,.ics,.sub,.srt,.odt,.epub,.eml,.msg,.mp3,.m4a,.wav,.webm,.amr,.mp4,.mov,.mpeg,.mpga';

export type DocumentType = 'TXT' | 'MD' | 'MARKDOWN' | 'PDF' | 'HTML' | 'XLSX' | 'XLS' | 'DOCX' | 'CSV' | 'EML' | 'MSG' | 'PPTX' | 'PPT' | 'XML' | 'EPUB';
export type ImageType = 'JPG' | 'JPEG' | 'PNG' | 'GIF' | 'WEBP' | 'SVG';
export type AudioType = 'MP3' | 'M4A' | 'WAV' | 'WEBM' | 'AMR';
export type VideoType = 'MP4' | 'MOV' | 'MPEG' | 'MPGA';
export type CustomType = string;


export type FileType = DocumentType | ImageType | AudioType | VideoType | CustomType;
