import * as echarts from 'echarts';

const colorPalette = [
  '#d87c7c',
  '#919e8b',
  '#d7ab82',
  '#6e7074',
  '#61a0a8',
  '#efa18d',
  '#787464',
  '#cc7e63',
  '#724e58',
  '#4b565b'
];

const theme = {
  color: colorPalette,
  backgroundColor: '#fef8ef',
  graph: {
    color: colorPalette
  }
};

// 注册主题
echarts.registerTheme('vintage', theme);

// 导出主题配置以便其他地方使用
export default theme;