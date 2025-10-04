# Sora 视频生成插件

基于飞书多维表格的 Sora-2 AI 视频生成插件，通过 302.ai API 实现文本到视频的生成功能。

## 功能特性

- **AI 视频生成**：使用 Sora-2 模型根据文本描述生成视频
- **多种视频方向**：支持竖屏（portrait）、横屏（landscape）、方形（square）三种视频方向
- **异步任务处理**：自动创建任务并轮询获取生成结果
- **多语言支持**：支持中文、英文、日文界面
- **飞书集成**：无缝集成到飞书多维表格中使用

## 技术实现

### 核心流程

1. **创建视频任务**
   - 调用 302.ai API 创建视频生成任务
   - 使用 Sora-2 模型
   - 提交视频描述和方向参数

2. **轮询任务状态**
   - 每 10 秒查询一次任务状态
   - 最多等待 15 分钟（90 次轮询）
   - 支持的状态：processing（处理中）、completed（完成）、failed（失败）、error（错误）

3. **返回结果**
   - 任务 ID
   - 任务状态
   - 视频 URL（生成成功后）
   - 创建时间

### 输入参数

- **视频描述（prompt）**：必填，描述要生成的视频内容
- **视频方向（orientation）**：必填，可选值：
  - `portrait`：竖屏（默认）
  - `landscape`：横屏
  - `square`：方形

### 输出字段

- **taskId**：任务唯一标识符
- **status**：任务状态
- **videoUrl**：生成的视频地址
- **createdAt**：任务创建时间

## 快速开始

### 环境要求

- Node.js
- npm

### 安装依赖

```bash
npm install
```

### 配置 API 密钥

1. 获取 302.ai API 密钥（访问 https://302.ai）
2. 在飞书多维表格中配置授权信息

### 开发调试

```bash
# 启动开发服务器
npm start

# 测试执行函数
npm run dev
```

### 构建发布

```bash
# 打包插件
npm run pack
```

打包完成后会在 `output` 目录生成 `output.zip` 文件，可上传到飞书多维表格。

## API 说明

本插件使用 302.ai 提供的 Sora API 服务：

- **创建任务接口**：`POST https://api.302.ai/sora/v2/video`
- **查询任务接口**：`GET https://api.302.ai/sora/v2/video/{taskId}`

详细 API 文档请参考 [apidocs.md](./apidocs.md)

## 技术栈

- **框架**：Lark Block Basekit（飞书多维表格插件开发框架）
- **语言**：TypeScript
- **API**：302.ai Sora API
- **认证**：Bearer Token

## 注意事项

- 视频生成通常需要较长时间，插件会自动等待最多 15 分钟
- 请确保 API 密钥有效且有足够的配额
- 生成的视频 URL 有时效性，请及时保存
- 建议使用清晰、具体的描述以获得更好的视频生成效果

## 许可证

ISC