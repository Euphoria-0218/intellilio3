import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'; // 显式导入 utc 插件
import timezone from 'dayjs/plugin/timezone'; // 显式导入 timezone 插件

// 扩展 dayjs 插件
dayjs.extend(utc);
dayjs.extend(timezone);


export const utcTimestampToLocalString = (timestamp: string): string => {
  return dayjs.utc(timestamp).tz('Asia/Shanghai').format('YYYY-MM-DD HH:mm:ss');
};

