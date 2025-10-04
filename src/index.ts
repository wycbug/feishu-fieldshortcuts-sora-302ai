import {
  basekit,
  FieldType,
  field,
  FieldComponent,
  FieldCode,
  NumberFormatter,
  AuthorizationType,
} from "@lark-opdev/block-basekit-server-api";
const { t } = field;

// 通过addDomainList添加请求接口的域名，不可写多个addDomainList，否则会被覆盖
basekit.addDomainList(["api.302.ai", "filesystem.site"]);

basekit.addField({
  // 定义授权方式
  authorizations: [
    {
      id: "sora_api_auth",
      platform: "openai",
      type: AuthorizationType.HeaderBearerToken,
      required: true,
      instructionsUrl: "https://302.ai",
      label: "302.ai API密钥",
      icon: {
        light:
          "https://lf3-static.bytednsdoc.com/obj/eden-cn/eqgeh7upeubqnulog/chatbot.svg",
        dark: "https://lf3-static.bytednsdoc.com/obj/eden-cn/eqgeh7upeubqnulog/chatbot.svg",
      },
    },
  ],
  // 定义捷径的i18n语言资源
  i18n: {
    messages: {
      "zh-CN": {
        prompt: "视频描述",
        model: "模型",
        orientation: "视频方向",
        taskId: "任务ID",
        videoUrl: "视频地址",
        status: "状态",
        createdAt: "创建时间",
      },
      "en-US": {
        prompt: "Video Description",
        model: "Model",
        orientation: "Orientation",
        taskId: "Task ID",
        videoUrl: "Video URL",
        status: "Status",
        createdAt: "Created At",
      },
      "ja-JP": {
        prompt: "動画説明",
        model: "モデル",
        orientation: "方向",
        taskId: "タスクID",
        videoUrl: "動画URL",
        status: "ステータス",
        createdAt: "作成時間",
      },
    },
  },
  // 定义捷径的入参
  formItems: [
    {
      key: "prompt",
      label: t("prompt"),
      component: FieldComponent.Input,
      validator: {
        required: true,
      },
      props: {
        placeholder: "请输入视频描述",
      },
      tooltips: [
        {
          type: "text",
          content: "请输入视频描述",
        },
      ],
    },
    {
      key: "orientation",
      label: t("orientation"),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: "portrait", value: "portrait" },
          { label: "landscape", value: "landscape" },
          { label: "square", value: "square" },
        ],
      },
      validator: {
        required: true,
      },
      defaultValue: "portrait",
    },
  ],
  // 定义捷径的返回结果类型
  resultType: {
    type: FieldType.Object,
    extra: {
      icon: {
        light:
          "https://lf3-static.bytednsdoc.com/obj/eden-cn/eqgeh7upeubqnulog/chatbot.svg",
      },
      properties: [
        {
          key: "taskId",
          isGroupByKey: true,
          type: FieldType.Text,
          label: t("taskId"),
          primary: true,
        },
        {
          key: "status",
          type: FieldType.Text,
          label: t("status"),
        },
        {
          key: "videoUrl",
          type: FieldType.Text,
          label: t("videoUrl"),
        },
        {
          key: "createdAt",
          type: FieldType.Text,
          label: t("createdAt"),
        },
      ],
    },
  },
  // formItemParams 为运行时传入的字段参数，对应字段配置里的 formItems （如引用的依赖字段）
  execute: async (
    formItemParams: {
      prompt: string;
      orientation: { value: string; label: string };
    },
    context
  ) => {
    const { prompt } = formItemParams;
    // 处理 orientation，如果是对象则取 value，否则直接使用
    const orientation =
      typeof formItemParams.orientation === "object"
        ? formItemParams.orientation.value
        : formItemParams.orientation || "portrait";
    /** 为方便查看日志，使用此方法替代console.log */
    function debugLog(arg: any) {
      // @ts-ignore
      console.log(
        JSON.stringify({
          formItemParams,
          context,
          arg,
        })
      );
    }
    try {
      // 步骤1: 创建视频生成任务
      const createTaskBody = {
        model: "sora-2",
        orientation,
        prompt,
        images: [],
      };

      debugLog({
        "===1 创建任务请求参数": createTaskBody,
      });

      const createResText: any = await context
        .fetch(
          "https://api.302.ai/sora/v2/video",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(createTaskBody),
          },
          "sora_api_auth"
        )
        .then((res) => res.text());

      debugLog({
        "===2 创建任务返回结果": createResText,
      });

      const createRes = JSON.parse(createResText);

      if (createRes.code !== 200) {
        return {
          code: FieldCode.Success,
          data: {
            taskId: `错误: ${createRes.message || "创建任务失败"}`,
            status: "error",
            videoUrl: "",
            createdAt: "",
          },
        };
      }

      const taskId = createRes.data.id;
      // 尝试从多个可能的字段名获取创建时间
      const createdAt = createRes.data.created_at || createRes.data.createdAt || createRes.data.created || "";

      // 步骤2: 轮询获取任务结果（最多等待15分钟）
      const maxRetries = 90; // 90次，每次10秒，总计15分钟
      let retryCount = 0;
      let videoUrl = "";
      let status = "processing";

      while (retryCount < maxRetries) {
        // 等待10秒
        await new Promise((resolve) => setTimeout(resolve, 10000));

        const getResText: any = await context
          .fetch(
            `https://api.302.ai/sora/v2/video/${taskId}`,
            {
              method: "GET",
            },
            "sora_api_auth"
          )
          .then((res) => res.text());

        debugLog({
          [`===3.${retryCount} 查询任务返回结果`]: getResText,
        });

        const getRes = JSON.parse(getResText);

        if (getRes.code !== 200) {
          break;
        }

        status = getRes.data.status;

        if (status === "completed") {
          videoUrl = getRes.data.outputs?.[0] || "";
          break;
        } else if (status === "failed" || status === "error") {
          break;
        }

        retryCount++;
      }

      return {
        code: FieldCode.Success,
        data: {
          taskId,
          status,
          videoUrl,
          createdAt,
        },
      };
    } catch (e) {
      console.log("====error", String(e));
      debugLog({
        "===999 异常错误": String(e),
      });
      return {
        code: FieldCode.Error,
      };
    }
  },
});
export default basekit;
