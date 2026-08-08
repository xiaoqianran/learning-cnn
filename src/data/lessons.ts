export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explain: string;
};

export type DemoKind =
  | "convolution"
  | "padding-stride"
  | "pooling"
  | "activation"
  | "multi-channel"
  | "receptive"
  | "filters"
  | "architecture"
  | "feature-map"
  | "train-toy"
  | "transfer"
  | "metrics"
  | "challenge";

export type LessonBlock =
  | { type: "text"; title?: string; body: string }
  | { type: "code"; title?: string; lang?: string; code: string }
  | { type: "tip"; body: string }
  | { type: "demo"; kind: DemoKind; title: string; hint?: string }
  | { type: "quiz"; questions: QuizQuestion[] };

export type Lesson = {
  slug: string;
  title: string;
  summary: string;
  level: "入门" | "进阶" | "实战";
  track: "基础" | "结构" | "训练" | "经典网络" | "工程化" | "面试" | "资料对齐";
  format?: "course" | "reference";
  minutes: number;
  /** 外部文档路径或 URL 片段 */
  official?: string;
  blocks: LessonBlock[];
};

function q(
  id: string,
  question: string,
  options: string[],
  answer: number,
  explain: string,
): QuizQuestion {
  return { id, question, options, answer, explain };
}

export const LESSONS: Lesson[] = [
  {
    slug: "intro",
    title: "CNN 是什么",
    summary: "卷积神经网络如何从像素中学到边缘、纹理与物体。",
    level: "入门",
    track: "基础",
    minutes: 8,
    official: "https://cs231n.github.io/convolutional-networks/",
    blocks: [
      {
        type: "text",
        title: "一句话",
        body: "CNN（Convolutional Neural Network）用「可学习的卷积核」在图像上滑动，逐层提取从局部到全局的特征。它共享权重、保留空间结构，比全连接网络更适合视觉。",
      },
      {
        type: "text",
        title: "三个核心直觉",
        body: "1) 局部连接：每个神经元只看一小块邻域。\n2) 权重共享：同一卷积核扫整张图，参数量大幅下降。\n3) 层次特征：浅层边缘 / 中层纹理 / 深层部件与语义。",
      },
      {
        type: "code",
        title: "对应伪代码 · 一次卷积",
        lang: "python",
        code: `# 输入 X: (H, W)  卷积核 K: (k, k)
# 输出 Y: (H-k+1, W-k+1)
for i in range(H - k + 1):
    for j in range(W - k + 1):
        Y[i, j] = sum(X[i:i+k, j:j+k] * K)`,
      },
      { type: "demo", kind: "convolution", title: "动手：看卷积核如何滑动" },
      {
        type: "quiz",
        questions: [
          q("i1", "CNN 相对全连接的主要优势？", ["参数更少且保留空间结构", "一定更深", "不需要数据", "只用于 NLP"], 0, "权重共享 + 局部连接。"),
          q("i2", "卷积核在做什么？", ["随机打乱像素", "局部加权求和形成特征", "只做归一化", "只做池化"], 1, "核与局部 patch 做点积。"),
        ],
      },
    ],
  },
  {
    slug: "why-cnn",
    title: "为什么不用全连接",
    summary: "参数爆炸、平移不变性与归纳偏置。",
    level: "入门",
    track: "基础",
    minutes: 7,
    blocks: [
      {
        type: "text",
        title: "参数量对比",
        body: "一张 224×224×3 图像若直接接 1000 维全连接，第一层就有约 1.5 亿参数。3×3 卷积核、64 通道时参数大约是 3×3×3×64 ≈ 1.7k 量级，差距巨大。",
      },
      {
        type: "text",
        title: "归纳偏置",
        body: "CNN 假设「相邻像素相关」「同一模式可在不同位置复现」。这种先验在自然图像上极强，因此样本效率更高。",
      },
      {
        type: "tip",
        body: "现代 Vision Transformer 用注意力也能做视觉，但 CNN 的局部性与效率在边缘设备上仍极有价值。",
      },
      {
        type: "quiz",
        questions: [
          q("w1", "全连接处理大图的主要问题？", ["无法反向传播", "参数爆炸且破坏空间结构", "不能用 GPU", "必须用池化"], 1, "每个像素到每个神经元都有权重。"),
        ],
      },
    ],
  },
  {
    slug: "tensors",
    title: "张量与特征图",
    summary: "NCHW / NHWC、通道与 batch 维。",
    level: "入门",
    track: "基础",
    minutes: 8,
    blocks: [
      {
        type: "text",
        title: "形状约定",
        body: "PyTorch 常用 NCHW：(batch, channel, height, width)。\nTensorFlow/Keras 常用 NHWC：(batch, height, width, channel)。\n一张 RGB 图 batch=1 时形状可以是 (1, 3, H, W)。",
      },
      {
        type: "code",
        title: "PyTorch 形状",
        lang: "python",
        code: `import torch
x = torch.randn(8, 3, 224, 224)  # NCHW
# 卷积后通道通常变多、空间变小
# e.g. (8, 64, 112, 112)`,
      },
      {
        type: "tip",
        body: "写代码时先 print(x.shape)，比猜维度省一小时。",
      },
      {
        type: "quiz",
        questions: [
          q("t1", "PyTorch 默认图像张量布局？", ["NHWC", "NCHW", "CHWN", "HNWC"], 1, "N=batch, C=channel, H/W=空间。"),
          q("t2", "特征图的「通道」表示？", ["图片数量", "不同滤波器的响应", "只表示颜色", "学习率"], 1, "每个通道是一种特征响应。"),
        ],
      },
    ],
  },
  {
    slug: "convolution",
    title: "卷积运算详解",
    summary: "点积、特征响应与可学习滤波器。",
    level: "入门",
    track: "基础",
    minutes: 12,
    official: "https://cs231n.github.io/convolutional-networks/#conv",
    blocks: [
      {
        type: "text",
        title: "数学",
        body: "输出 Y[i,j] = Σ_u Σ_v X[i+u, j+v] · K[u,v] + b。\n训练时通过反向传播更新 K 与 b，让滤波器逐渐变成边缘检测、纹理检测等。",
      },
      {
        type: "code",
        title: "对应源码 · 手动 3×3 卷积",
        lang: "python",
        code: `import numpy as np

def conv2d(x, k):
    H, W = x.shape
    kh, kw = k.shape
    out = np.zeros((H - kh + 1, W - kw + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = np.sum(x[i:i+kh, j:j+kw] * k)
    return out

# Sobel-x 近似边缘检测
kx = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], float)`,
      },
      { type: "demo", kind: "convolution", title: "动手：拖动核位置看响应" },
      { type: "demo", kind: "filters", title: "动手：经典边缘核效果" },
      {
        type: "quiz",
        questions: [
          q("c1", "卷积输出一个位置的值等于？", ["最大值池化", "局部 patch 与核的点积 + bias", "全局平均", "Softmax"], 1, "加权求和。"),
          q("c2", "训练时卷积核会？", ["永远固定", "通过梯度更新", "只能是 3×3", "只能检测颜色"], 1, "参数可学习。"),
        ],
      },
    ],
  },
  {
    slug: "padding-stride",
    title: "Padding 与 Stride",
    summary: "控制输出尺寸：same / valid、步长。",
    level: "入门",
    track: "基础",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "输出尺寸公式",
        body: "out = floor((in + 2p - k) / s) + 1\n其中 p=padding，k=kernel，s=stride。\n\n· valid (p=0)：空间逐渐缩小\n· same：通常选 p 使 out≈in（s=1 时）\n· stride=2：近似下采样",
      },
      {
        type: "code",
        title: "PyTorch",
        lang: "python",
        code: `import torch.nn as nn
nn.Conv2d(3, 64, kernel_size=3, stride=1, padding=1)  # 保尺寸
nn.Conv2d(64, 128, kernel_size=3, stride=2, padding=1)  # 减半`,
      },
      { type: "demo", kind: "padding-stride", title: "动手：调 p / s 看输出形状" },
      {
        type: "quiz",
        questions: [
          q("p1", "stride=2 的常见作用？", ["增加通道", "空间下采样", "提高分辨率", "去掉激活"], 1, "输出大约减半。"),
          q("p2", "3×3 same 卷积常用 padding？", ["0", "1", "3", "5"], 1, "p=(k-1)/2。"),
        ],
      },
    ],
  },
  {
    slug: "pooling",
    title: "池化层",
    summary: "Max / Avg Pool：降采样与平移鲁棒。",
    level: "入门",
    track: "基础",
    minutes: 8,
    blocks: [
      {
        type: "text",
        title: "池化做什么",
        body: "在局部窗口取最大（Max）或平均（Avg），减小特征图、扩大感受野、增强轻微平移鲁棒。现代网络常用 stride 卷积替代部分池化。",
      },
      {
        type: "code",
        title: "PyTorch",
        lang: "python",
        code: `nn.MaxPool2d(kernel_size=2, stride=2)
nn.AdaptiveAvgPool2d((1, 1))  # 全局平均池化 GAP`,
      },
      { type: "demo", kind: "pooling", title: "动手：Max vs Avg" },
      {
        type: "quiz",
        questions: [
          q("po1", "MaxPool 取的是？", ["窗口平均", "窗口最大值", "窗口中位数", "窗口和"], 1, "突出最强激活。"),
          q("po2", "GAP 常用于？", ["输入增强", "接分类头前压成向量", "卷积初始化", "学习率衰减"], 1, "AdaptiveAvgPool2d(1)。"),
        ],
      },
    ],
  },
  {
    slug: "activation",
    title: "激活函数",
    summary: "ReLU 家族与非线性的必要性。",
    level: "入门",
    track: "基础",
    minutes: 9,
    blocks: [
      {
        type: "text",
        title: "为什么需要非线性",
        body: "纯线性层叠仍是线性变换。ReLU(x)=max(0,x) 简单、稀疏、反向传播友好，是 CNN 默认选择。变体：LeakyReLU、GELU、SiLU。",
      },
      {
        type: "code",
        title: "常用激活",
        lang: "python",
        code: `nn.ReLU(inplace=True)
nn.GELU()
nn.SiLU()  # Swish
# 现代分类头前仍常见 ReLU / GELU`,
      },
      { type: "demo", kind: "activation", title: "动手：对比激活曲线" },
      {
        type: "quiz",
        questions: [
          q("a1", "ReLU 的公式？", ["1/(1+e^-x)", "max(0,x)", "tanh(x)", "x^2"], 1, "负半轴截断。"),
          q("a2", "没有激活的多层卷积等价于？", ["更强的非线性", "一层大线性变换（近似）", "自动正则", "BatchNorm"], 1, "线性复合仍线性。"),
        ],
      },
    ],
  },
  {
    slug: "multi-channel",
    title: "多通道卷积",
    summary: "输入通道 × 输出通道：核是 4D 张量。",
    level: "入门",
    track: "基础",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "核的形状",
        body: "Conv2d(Cin, Cout, k)：权重形状 (Cout, Cin, k, k)。\n对每个输出通道，把 Cin 个输入通道的卷积结果相加再加 bias。",
      },
      {
        type: "code",
        title: "参数量",
        lang: "python",
        code: `# Conv2d(3, 64, 3) 参数量
# 权重: 64 * 3 * 3 * 3 = 1728
# bias: 64
# 总计 1792`,
      },
      { type: "demo", kind: "multi-channel", title: "动手：RGB 三通道合成" },
      {
        type: "quiz",
        questions: [
          q("m1", "Conv2d(16, 32, 3) 权重 shape？", ["(3,3)", "(32,16,3,3)", "(16,32,3,3)", "(32,3,3)"], 1, "PyTorch: (out,in,k,k)。"),
        ],
      },
    ],
  },
  {
    slug: "receptive-field",
    title: "感受野",
    summary: "输出一个像素「看」到原图多大区域。",
    level: "进阶",
    track: "结构",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "堆叠如何扩大视野",
        body: "两个 3×3 卷积（stride=1）的感受野 = 5×5，参数却比一个 5×5 少，且多一层非线性。池化 / stride 会快速扩大感受野。",
      },
      {
        type: "tip",
        body: "检测小目标时感受野过大可能反而糊掉细节；分割任务要特别设计多尺度。",
      },
      { type: "demo", kind: "receptive", title: "动手：层数与感受野" },
      {
        type: "quiz",
        questions: [
          q("r1", "两个 3×3 堆叠（s=1,p=0）感受野？", ["3", "5", "6", "9"], 1, "3+3-1=5。"),
        ],
      },
    ],
  },
  {
    slug: "batch-norm",
    title: "Batch Normalization",
    summary: "稳定训练、允许更大学习率。",
    level: "进阶",
    track: "结构",
    minutes: 9,
    blocks: [
      {
        type: "text",
        title: "在做什么",
        body: "对每个通道在 batch（与空间）上标准化，再学 scale/shift。CNN 里常用 BN 接在卷积后、激活前（也有激活后的变体）。",
      },
      {
        type: "code",
        title: "常见顺序",
        lang: "python",
        code: `nn.Sequential(
  nn.Conv2d(c_in, c_out, 3, padding=1, bias=False),
  nn.BatchNorm2d(c_out),
  nn.ReLU(inplace=True),
)`,
      },
      {
        type: "quiz",
        questions: [
          q("b1", "BN 主要帮助？", ["增大模型参数", "稳定分布、加速收敛", "自动标注数据", "替换损失函数"], 1, "减少内部协变量偏移、平滑优化。"),
        ],
      },
    ],
  },
  {
    slug: "dropout-reg",
    title: "正则化：Dropout 与权重衰减",
    summary: "防过拟合的常用手段。",
    level: "进阶",
    track: "结构",
    minutes: 8,
    blocks: [
      {
        type: "text",
        title: "CNN 里怎么用",
        body: "空间特征图上有时用 Dropout2d；分类头全连接更常用 Dropout。权重衰减（weight decay）几乎总是开着。数据增强往往比盲目加大 Dropout 更有效。",
      },
      {
        type: "quiz",
        questions: [
          q("d1", "Dropout 在训练时？", ["随机置零部分激活", "增大学习率", "改变卷积核尺寸", "关闭 BN"], 0, "降低共适应。"),
        ],
      },
    ],
  },
  {
    slug: "lenet",
    title: "LeNet-5",
    summary: "CNN 鼻祖：卷积-池化-全连接流水线。",
    level: "进阶",
    track: "经典网络",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "结构骨架",
        body: "输入手写数字 → Conv → Pool → Conv → Pool → FC → Softmax。确立了「交替卷积与下采样再分类」的范式。",
      },
      {
        type: "code",
        title: "迷你 LeNet 风格",
        lang: "python",
        code: `class TinyLeNet(nn.Module):
    def __init__(self):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(1, 6, 5), nn.ReLU(), nn.AvgPool2d(2),
            nn.Conv2d(6, 16, 5), nn.ReLU(), nn.AvgPool2d(2),
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(16*4*4, 120), nn.ReLU(),
            nn.Linear(120, 84), nn.ReLU(),
            nn.Linear(84, 10),
        )
    def forward(self, x):
        return self.classifier(self.features(x))`,
      },
      { type: "demo", kind: "architecture", title: "动手：堆叠一层层看形状" },
      {
        type: "quiz",
        questions: [
          q("l1", "LeNet 主要贡献？", ["发明 Transformer", "奠定 CNN 流水线范式", "提出 ResNet", "发明 Adam"], 1, "早期成功的视觉 CNN。"),
        ],
      },
    ],
  },
  {
    slug: "alexnet",
    title: "AlexNet",
    summary: "2012 ImageNet：深度学习视觉爆发。",
    level: "进阶",
    track: "经典网络",
    minutes: 9,
    blocks: [
      {
        type: "text",
        title: "关键点",
        body: "更深更大、ReLU、Dropout、数据增强、双 GPU 训练。证明大规模监督数据 + GPU 上的深度 CNN 极强。",
      },
      {
        type: "quiz",
        questions: [
          q("al1", "AlexNet 在 ImageNet 上证明了？", ["SVM 更强", "深度 CNN + GPU 可大幅刷新精度", "只能处理 28×28", "不需要数据增强"], 1, "深度学习视觉转折点。"),
        ],
      },
    ],
  },
  {
    slug: "vgg",
    title: "VGG：全部用 3×3",
    summary: "深度与简洁设计：重复 3×3 块。",
    level: "进阶",
    track: "经典网络",
    minutes: 9,
    blocks: [
      {
        type: "text",
        title: "设计哲学",
        body: "只用 3×3 卷积堆叠，池化降采样，通道按 64→128→256→512 倍增。结构清晰，迁移学习常用 backbone（虽参数偏大）。",
      },
      {
        type: "tip",
        body: "两个 3×3 感受野≈5×5，参数更少、非线性更多——这是重要面试点。",
      },
      {
        type: "quiz",
        questions: [
          q("v1", "VGG 的核心设计？", ["Inception 分支", "重复 3×3 卷积块", "残差捷径", "深度可分离卷积"], 1, "简洁堆叠。"),
        ],
      },
    ],
  },
  {
    slug: "resnet",
    title: "ResNet：残差学习",
    summary: "捷径连接让网络真正变深。",
    level: "进阶",
    track: "经典网络",
    minutes: 12,
    official: "https://arxiv.org/abs/1512.03385",
    blocks: [
      {
        type: "text",
        title: "残差块",
        body: "学 F(x) 使输出 = F(x) + x。捷径让梯度直通，缓解退化问题，使 50/101/152 层成为可能。Bottleneck：1×1 降维 → 3×3 → 1×1 升维。",
      },
      {
        type: "code",
        title: "残差块示意",
        lang: "python",
        code: `def residual_block(x, conv_path):
    return F.relu(conv_path(x) + x)  # 维度匹配时`,
      },
      { type: "demo", kind: "architecture", title: "动手：对比有无捷径的深度" },
      {
        type: "quiz",
        questions: [
          q("re1", "残差连接的输出？", ["F(x) 替换 x", "F(x)+x", "F(x)*x", "只拼接"], 1, "恒等捷径 + 残差映射。"),
          q("re2", "ResNet 解决的主要问题？", ["数据标注", "深层网络退化/难优化", "GPU 价格", "池化不可导"], 1, "让深度可用。"),
        ],
      },
    ],
  },
  {
    slug: "modern-cnn",
    title: "现代 CNN 速览",
    summary: "Inception、MobileNet、EfficientNet、ConvNeXt。",
    level: "进阶",
    track: "经典网络",
    minutes: 11,
    blocks: [
      {
        type: "text",
        title: "各走一条路",
        body: "· Inception：多尺度并行\n· MobileNet：深度可分离卷积，移动端友好\n· EfficientNet：复合缩放深度/宽度/分辨率\n· ConvNeXt：把 Transformer 训练配方搬回 CNN",
      },
      {
        type: "quiz",
        questions: [
          q("mo1", "MobileNet 关键思想？", ["更大全连接", "深度可分离卷积降算力", "去掉所有非线性", "只用 11×11 核"], 1, "depthwise + pointwise。"),
        ],
      },
    ],
  },
  {
    slug: "train-loop",
    title: "训练循环",
    summary: "forward → loss → backward → step。",
    level: "实战",
    track: "训练",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "标准一步",
        body: "1. 取 batch  2. 模型 train 模式  3. 清梯度  4. 前向  5. 算 loss  6. 反向  7. optimizer.step  8. 记录指标。验证集用 eval + no_grad。",
      },
      {
        type: "code",
        title: "PyTorch 训练一步",
        lang: "python",
        code: `model.train()
for x, y in loader:
    opt.zero_grad(set_to_none=True)
    logits = model(x)
    loss = criterion(logits, y)
    loss.backward()
    opt.step()`,
      },
      { type: "demo", kind: "train-toy", title: "动手：玩具损失下降曲线" },
      {
        type: "quiz",
        questions: [
          q("tr1", "zero_grad 的作用？", ["初始化权重", "清空上一步累积梯度", "关闭 dropout", "切换 GPU"], 1, "避免梯度累加（除非你有意 accumulation）。"),
        ],
      },
    ],
  },
  {
    slug: "loss-optim",
    title: "损失与优化器",
    summary: "CE / BCE、SGD+Momentum、AdamW、学习率。",
    level: "实战",
    track: "训练",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "选型直觉",
        body: "多分类：CrossEntropyLoss（内部含 log-softmax）。\n优化器：SGD+momentum 泛化往往好；AdamW 收敛快、调参友好。\n学习率是第一超参：过大震荡，过小爬行。",
      },
      {
        type: "code",
        title: "常见配置",
        lang: "python",
        code: `criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
opt = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.05)
sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=epochs)`,
      },
      {
        type: "quiz",
        questions: [
          q("lo1", "多分类常用损失？", ["MSE only", "CrossEntropy", "仅 L1", "Hinge only"], 1, "配合 logits。"),
        ],
      },
    ],
  },
  {
    slug: "data-aug",
    title: "数据增强",
    summary: "翻转、裁剪、颜色抖动、AutoAugment。",
    level: "实战",
    track: "训练",
    minutes: 9,
    blocks: [
      {
        type: "text",
        title: "为什么增强",
        body: "让模型见到「合理变化」而不改标签，等效扩充数据、抑制过拟合。分类常用 RandomResizedCrop + Flip；检测/分割要同步变换框与 mask。",
      },
      {
        type: "code",
        title: "torchvision",
        lang: "python",
        code: `T.Compose([
  T.RandomResizedCrop(224),
  T.RandomHorizontalFlip(),
  T.ColorJitter(0.2, 0.2, 0.2, 0.1),
  T.ToTensor(),
  T.Normalize(mean, std),
])`,
      },
      {
        type: "quiz",
        questions: [
          q("da1", "随机水平翻转适合？", ["所有文字 OCR", "自然物体分类（多数情况）", "必须关掉", "只用于测试集"], 1, "注意文字/医学影像方向约束。"),
        ],
      },
    ],
  },
  {
    slug: "transfer",
    title: "迁移学习",
    summary: "预训练 backbone + 新分类头。",
    level: "实战",
    track: "训练",
    minutes: 11,
    blocks: [
      {
        type: "text",
        title: "标准配方",
        body: "1) 加载 ImageNet 预训练\n2) 替换最后的 fc / classifier\n3) 先冻 backbone 训头，再小学习率微调\n小数据时迁移几乎是默认选项。",
      },
      {
        type: "code",
        title: "torchvision 迁移",
        lang: "python",
        code: `from torchvision import models
m = models.resnet18(weights="IMAGENET1K_V1")
for p in m.parameters():
    p.requires_grad = False
m.fc = nn.Linear(m.fc.in_features, num_classes)
# 先只训 m.fc，再解冻微调`,
      },
      { type: "demo", kind: "transfer", title: "动手：冻结层与可训练参数" },
      {
        type: "quiz",
        questions: [
          q("tf1", "迁移学习常见第一步？", ["随机初始化全部", "加载预训练并改分类头", "删除所有卷积", "只用测试集训练"], 1, "复用通用视觉特征。"),
        ],
      },
    ],
  },
  {
    slug: "evaluation",
    title: "评估指标",
    summary: "Accuracy、Precision/Recall、F1、混淆矩阵。",
    level: "实战",
    track: "训练",
    minutes: 9,
    blocks: [
      {
        type: "text",
        title: "别只看准确率",
        body: "类别不均衡时 Accuracy 会骗人。看混淆矩阵、每类 Recall、宏/微平均 F1。阈值任务要画 PR / ROC。",
      },
      { type: "demo", kind: "metrics", title: "动手：不均衡下的指标陷阱" },
      {
        type: "quiz",
        questions: [
          q("ev1", "正负样本 99:1 时 99% 准确率可能？", ["一定很好", "模型可能全预测多数类", "等于 F1=0.99", "无需验证集"], 1, "要看少数类召回。"),
        ],
      },
    ],
  },
  {
    slug: "common-bugs",
    title: "训练常见坑",
    summary: "不收敛、过拟合、维度错误、train/eval 模式。",
    level: "实战",
    track: "训练",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "排障清单",
        body: "· loss 不降：学习率、标签是否对、是否忘记 zero_grad / step\n· 过拟合：增强、weight decay、早停、更多数据\n· 维度错：NCHW 搞反、池化后 Linear 输入\n· 验证很差但训练很好：漏了 model.eval() 或 BN/Dropout 状态",
      },
      {
        type: "tip",
        body: "先把模型在 1 个 batch 上过拟合到近 100%，证明管道通，再谈泛化。",
      },
      {
        type: "quiz",
        questions: [
          q("cb1", "验证前应？", ["model.train()", "model.eval() 且 no_grad", "增大 dropout", "随机打乱标签"], 1, "固定 BN 统计、关 Dropout。"),
        ],
      },
    ],
  },
  {
    slug: "pytorch-cnn",
    title: "PyTorch 实现完整 CNN",
    summary: "Module、DataLoader、保存与恢复。",
    level: "实战",
    track: "工程化",
    minutes: 12,
    official: "https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html",
    blocks: [
      {
        type: "text",
        title: "最小可运行骨架",
        body: "Dataset → DataLoader → Model → Loss → Optimizer → 训练循环 → torch.save。把超参放配置，把指标写入日志。",
      },
      {
        type: "code",
        title: "完整小模型",
        lang: "python",
        code: `class SmallCNN(nn.Module):
    def __init__(self, n_classes=10):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(3, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(),
            nn.MaxPool2d(2),
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(64, n_classes),
        )
    def forward(self, x):
        return self.net(x)

torch.save({"model": model.state_dict(), "opt": opt.state_dict()}, "ckpt.pt")`,
      },
      {
        type: "quiz",
        questions: [
          q("pt1", "保存推理权重通常存？", ["整个 DataLoader", "state_dict", "只有 loss", "随机数种子即可"], 1, "model.state_dict()。"),
        ],
      },
    ],
  },
  {
    slug: "keras-cnn",
    title: "Keras / TensorFlow 速写",
    summary: "Sequential API 快速搭建。",
    level: "实战",
    track: "工程化",
    minutes: 9,
    blocks: [
      {
        type: "code",
        title: "Keras Sequential",
        lang: "python",
        code: `from tensorflow import keras
from tensorflow.keras import layers

model = keras.Sequential([
  layers.Input(shape=(32, 32, 3)),
  layers.Conv2D(32, 3, padding="same", activation="relu"),
  layers.MaxPool2D(),
  layers.Conv2D(64, 3, padding="same", activation="relu"),
  layers.GlobalAveragePooling2D(),
  layers.Dense(10),
])
model.compile(optimizer="adam",
              loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),
              metrics=["accuracy"])`,
      },
      {
        type: "quiz",
        questions: [
          q("k1", "Keras 默认图像通道维在？", ["第二维 NCHW", "最后一维 NHWC", "没有通道", "任意"], 1, "channels_last。"),
        ],
      },
    ],
  },
  {
    slug: "deploy",
    title: "导出与部署",
    summary: "ONNX、TorchScript、量化直觉。",
    level: "实战",
    track: "工程化",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "路径",
        body: "训练框架 → 导出 ONNX / TorchScript → 推理引擎（ONNX Runtime、TensorRT、CoreML）。移动端可再量化 int8 降体积与延迟。",
      },
      {
        type: "code",
        title: "导出 ONNX",
        lang: "python",
        code: `torch.onnx.export(
  model.eval(), torch.randn(1, 3, 224, 224),
  "model.onnx", input_names=["input"], output_names=["logits"],
  opset_version=17,
)`,
      },
      {
        type: "quiz",
        questions: [
          q("de1", "跨框架部署常用中间格式？", ["CSV", "ONNX", "Markdown", "JSON only"], 1, "开放神经网络交换格式。"),
        ],
      },
    ],
  },
  {
    slug: "feature-viz",
    title: "特征可视化",
    summary: "看中间层在关注什么。",
    level: "进阶",
    track: "工程化",
    minutes: 8,
    blocks: [
      {
        type: "text",
        title: "方法",
        body: "· 中间特征图直接可视化\n· 卷积核（第一层常呈边缘/颜色）\n· Grad-CAM 看类别相关区域\n调试「模型在看哪」极有帮助。",
      },
      { type: "demo", kind: "feature-map", title: "动手：特征图热力示意" },
      {
        type: "quiz",
        questions: [
          q("fv1", "Grad-CAM 主要用于？", ["加速训练", "定位类别相关区域", "数据标注自动化", "替换 BN"], 1, "可解释性。"),
        ],
      },
    ],
  },
  {
    slug: "interview",
    title: "CNN 面试串讲",
    summary: "高频题一条线串起来。",
    level: "实战",
    track: "面试",
    minutes: 14,
    blocks: [
      {
        type: "text",
        title: "必答清单",
        body: "1. 卷积 vs 全连接\n2. 参数量与输出尺寸计算\n3. 感受野\n4. 池化 vs stride 卷积\n5. ResNet 为何能深\n6. BN 训练/推理差异\n7. 过拟合对策\n8. 迁移学习步骤\n9. NCHW/NHWC\n10. 1×1 卷积用途（降维/混通道）",
      },
      {
        type: "tip",
        body: "答题结构：定义 → 公式/图 → 优缺点 → 项目里怎么用。",
      },
      { type: "demo", kind: "challenge", title: "挑战：快速计算输出尺寸" },
      {
        type: "quiz",
        questions: [
          q("iv1", "1×1 卷积的作用？", ["只能模糊图像", "通道降维/升维与跨通道混合", "必须配合池化", "不能有 bias"], 1, "pointwise conv。"),
          q("iv2", "推理时 BN 使用？", ["当前 batch 统计", "运行均值/方差", "随机统计", "关掉所有缩放"], 1, "running mean/var。"),
        ],
      },
    ],
  },
  {
    slug: "cs231n-map",
    title: "CS231n 对照地图",
    summary: "斯坦福 CS231n 与本站课对应。",
    level: "入门",
    track: "资料对齐",
    format: "reference",
    minutes: 6,
    official: "https://cs231n.github.io/",
    blocks: [
      {
        type: "text",
        title: "推荐阅读顺序",
        body: "CS231n Convolutional Networks → Training NN → Transfer Learning。本站「基础/结构/训练」覆盖同一主线，并用交互 Demo 补直觉。",
      },
      {
        type: "quiz",
        questions: [
          q("cs1", "CS231n 主要讲？", ["编译原理", "计算机视觉与深度学习", "操作系统", "数据库"], 1, "视觉方向经典公开课。"),
        ],
      },
    ],
  },
  {
    slug: "conv-math",
    title: "卷积尺寸速算卡",
    summary: "面试默写：out 公式与参数量。",
    level: "进阶",
    track: "资料对齐",
    format: "reference",
    minutes: 6,
    blocks: [
      {
        type: "text",
        title: "公式墙",
        body: "out = ⌊(in + 2p − k)/s⌋ + 1\n参数 = Cout × (Cin × k × k + 1)  （含 bias）\n深度可分离：Cin×k×k + Cin×Cout（pointwise）",
      },
      { type: "demo", kind: "challenge", title: "再练：尺寸速算" },
      {
        type: "quiz",
        questions: [
          q("cm1", "in=8,k=3,p=1,s=2 的 out？", ["3", "4", "5", "8"], 1, "floor((8+2-3)/2)+1=4。"),
        ],
      },
    ],
  },
];

export const TRACKS = [
  "基础",
  "结构",
  "经典网络",
  "训练",
  "工程化",
  "面试",
  "资料对齐",
] as const;

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}

export function getLessonIndex(slug: string): number {
  return LESSONS.findIndex((l) => l.slug === slug);
}

export function getAdjacent(slug: string): {
  prev?: Lesson;
  next?: Lesson;
} {
  const i = getLessonIndex(slug);
  if (i < 0) return {};
  return {
    prev: i > 0 ? LESSONS[i - 1] : undefined,
    next: i < LESSONS.length - 1 ? LESSONS[i + 1] : undefined,
  };
}

export function getLessonsByTrack(track: Lesson["track"]) {
  return LESSONS.filter((l) => l.track === track);
}

export function getAllQuizQuestions(): Array<
  QuizQuestion & { lessonSlug: string; lessonTitle: string }
> {
  const out: Array<QuizQuestion & { lessonSlug: string; lessonTitle: string }> = [];
  for (const lesson of LESSONS) {
    for (const block of lesson.blocks) {
      if (block.type === "quiz") {
        for (const qz of block.questions) {
          out.push({
            ...qz,
            lessonSlug: lesson.slug,
            lessonTitle: lesson.title,
          });
        }
      }
    }
  }
  return out;
}

export function isCourseLesson(l: Lesson): boolean {
  if (l.format === "reference") return false;
  if (l.format === "course") return true;
  return l.track !== "资料对齐";
}

export function getCourseLessons(): Lesson[] {
  return LESSONS.filter(isCourseLesson);
}
