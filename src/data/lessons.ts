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
    summary: "用卷积从像素中抽出边缘、纹理、部件与语义。",
    level: "入门",
    track: "基础",
    minutes: 12,
    official: "https://cs231n.github.io/convolutional-networks/",
    blocks: [
      {
        type: "text",
        title: "一句话定义",
        body: `CNN（Convolutional Neural Network，卷积神经网络）是一类专门处理「网格结构数据」的神经网络，最经典的应用是图像（2D 网格）。

它的核心操作是「卷积」：用一个很小的可学习矩阵（卷积核 / filter / kernel）在输入上滑动，每到一个位置就做局部加权求和，得到一张新的特征图（feature map）。

和全连接层不同，卷积天然保留空间邻域关系，并用同一套权重扫完整张图——这叫权重共享。`,
      },
      {
        type: "text",
        title: "三个必须建立的直觉",
        body: `1) 局部连接：输出上的一个像素只依赖输入的一小块邻域（比如 3×3），而不是整张图。这符合自然图像「近处相关、远处弱相关」的统计规律。

2) 权重共享：同一组核参数用于所有位置。检测「竖直边缘」的核在左上角和右下角用的是同一套权重，所以参数量远小于全连接，也更不容易过拟合。

3) 层次化特征：浅层倾向响应边缘/颜色/方向；中层组合成纹理、角点、简单部件；深层响应物体部件乃至语义。这不是人工规定的，而是数据驱动学出来的。`,
      },
      {
        type: "text",
        title: "和传统图像处理的关系",
        body: `Sobel、Laplacian、高斯模糊本质上也是卷积，但核是人手设计的固定系数。CNN 把核变成可学习参数：反向传播会自动把核调成「对当前任务有用」的滤波器。

所以学 CNN 时，先把「固定核卷积」算明白，再理解「核如何被梯度更新」——这是从图像处理迈向深度学习的关键一步。`,
      },
      {
        type: "code",
        title: "手算一次 3×3 卷积（伪代码）",
        lang: "python",
        code: `# 输入 X: (H, W)    核 K: (k, k)
# 无 padding、stride=1 时输出 (H-k+1, W-k+1)
for i in range(H - k + 1):
    for j in range(W - k + 1):
        Y[i, j] = (X[i:i+k, j:j+k] * K).sum() + bias`,
      },
      {
        type: "code",
        title: "最小可运行 Numpy",
        lang: "python",
        code: `import numpy as np

def conv2d_valid(x, k):
    H, W = x.shape
    kh, kw = k.shape
    out = np.zeros((H - kh + 1, W - kw + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = np.sum(x[i:i+kh, j:j+kw] * k)
    return out

x = np.array([[1, 2, 0, 1],[0, 1, 3, 2],[2, 0, 1, 0],[1, 1, 0, 2]], float)
k = np.array([[-1, 0, 1],[-1, 0, 1],[-1, 0, 1]], float)
print(conv2d_valid(x, k))`,
      },
      { type: "demo", kind: "convolution", title: "动手：核在图像上滑动",
        hint: "拖动窗口，观察局部 patch 与核点积如何变成一个输出像素" },
      { type: "demo", kind: "filters", title: "动手：经典边缘 / 模糊核",
        hint: "切换 Sobel / 边缘 / 模糊，看同一输入上的不同响应" },
      {
        type: "tip",
        body: `先别急着堆 ResNet。能手算 3×3 卷积、写出输出尺寸公式、解释权重共享，比背一堆网络名字有用得多。`,
      },
      {
        type: "quiz",
        questions: [
          q("i1", "CNN 相对「把图像拉平后全连接」的核心优势是？", ["参数更少，且保留空间局部结构", "一定更深所以更准", "完全不需要数据", "只能用于 NLP"], 0, "局部连接 + 权重共享大幅降参，并 inductive bias 适配图像。"),
          q("i2", "卷积核在每个位置实际计算的是？", ["随机打乱像素", "局部 patch 与核的加权求和（点积）", "只做全局平均", "只做归一化"], 1, "Y[i,j] = Σ patch⊙kernel (+bias)。"),
          q("i3", "浅层特征更常对应？", ["完整物体类别 logits", "边缘、颜色、方向等低级模式", "最终交叉熵", "学习率"], 1, "层次特征：浅层低级，深层语义。"),
        ],
      },
    ],
  },
  {
    slug: "why-cnn",
    title: "为什么不用全连接",
    summary: "参数爆炸、平移等变与归纳偏置。",
    level: "入门",
    track: "基础",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "参数量：算一笔账",
        body: `一张 224×224×3 的 ImageNet 图，若直接拉平成向量接一个 1000 维全连接层：
参数 ≈ 224×224×3×1000 ≈ 1.5 亿，仅第一层。

而 Conv2d(3, 64, kernel_size=3)：
参数 = 64×3×3×3 + 64(bias) = 1792。

差了近 5 个数量级。更深的全连接还会继续爆炸，且把「左上角的猫耳朵」和「右下角的猫耳朵」当成完全无关的特征——浪费了平移结构。`,
      },
      {
        type: "text",
        title: "归纳偏置（Inductive Bias）",
        body: `模型假设决定了「用多少数据能学好」。CNN 内置了：
· 局部性：重要模式通常是局部的（边缘、纹理）
· 平移可复用：同一模式在不同位置应共享检测器
· （配合池化/stride）一定程度的平移鲁棒

这些假设在自然图像上极强，所以 CNN 样本效率通常高于「无结构」的大 MLP。Vision Transformer 证明：数据够多时，更弱的偏置也能学好；但边缘设备、小数据、低延迟场景，CNN 仍然非常香。`,
      },
      {
        type: "text",
        title: "平移等变 vs 不变",
        body: `卷积（严格设定下）对平移是「等变」的：输入平移 → 特征图对应平移，而不是乱掉。
分类任务最终往往需要「不变」：猫在左边还是右边都叫猫——这常靠池化、全局平均池化、数据增强等逐步获得。

面试时别把 equivariance 和 invariance 混为一谈。`,
      },
      {
        type: "code",
        title: "参数量对比小实验",
        lang: "python",
        code: `import torch.nn as nn
H = W = 224
fc = nn.Linear(3 * H * W, 1000)
conv = nn.Conv2d(3, 64, 3, padding=1)
print('FC params:', sum(p.numel() for p in fc.parameters()))
print('Conv params:', sum(p.numel() for p in conv.parameters()))`,
      },
      {
        type: "tip",
        body: `现代网络也会在尾部用全局池化 + 小全连接/线性分类头。CNN 并不是「完全没有全连接」，而是「空间特征提取阶段用卷积」。`,
      },
      {
        type: "quiz",
        questions: [
          q("w1", "全连接处理大图的主要问题？", ["无法反向传播", "参数爆炸且破坏空间结构", "不能用 GPU", "必须用池化"], 1, "每个像素到每个神经元都有独立权重。"),
          q("w2", "「权重共享」主要带来？", ["参数量下降，同一模式可在多位置复用", "必然欠拟合", "不能做多分类", "必须固定核为 Sobel"], 0, "同一核扫全图。"),
        ],
      },
    ],
  },
  {
    slug: "tensors",
    title: "张量与特征图",
    summary: "NCHW / NHWC、通道含义与 shape 纪律。",
    level: "入门",
    track: "基础",
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "四维图像张量",
        body: `训练时图像几乎总是 4D：
· N：batch size，一次喂多少张
· C：通道。RGB=3；特征图里 C 可以是 64/128/256…
· H, W：空间高宽

布局（memory layout）有两派：
· PyTorch 默认 NCHW：(N, C, H, W)
· TensorFlow/Keras 默认常 NHWC：(N, H, W, C)

搞错布局是「维度对不上」的第一大来源。`,
      },
      {
        type: "text",
        title: "「通道」到底是什么",
        body: `输入层：通道常是颜色（R/G/B）或模态。
中间层：每个通道是「某种滤波器的响应图」。通道 17 可能偏爱竖边缘，通道 42 可能偏爱某个纹理——具体含义通常不可精确命名，但你可以可视化。

输出分类头前：常用全局平均池化把 (N,C,H,W) → (N,C)，再 Linear(C, num_classes)。`,
      },
      {
        type: "text",
        title: "Shape 纪律（强烈建议养成）",
        body: `1. 每层前后 print(x.shape) 或用 hook
2. 改网络先在假数据上跑通：torch.randn(2,3,224,224)
3. 写注释：# (N, 64, 56, 56)
4. 线性层输入 = C×H×W 或 GAP 后的 C——flatten 算错会 silent 地训出垃圾（或直接报错）`,
      },
      {
        type: "code",
        title: "PyTorch 形状演练",
        lang: "python",
        code: `import torch
import torch.nn as nn
x = torch.randn(8, 3, 224, 224)      # NCHW
conv = nn.Conv2d(3, 64, 3, padding=1, stride=2)
y = conv(x)
print(y.shape)  # (8, 64, 112, 112)
gap = nn.AdaptiveAvgPool2d(1)
z = gap(y).flatten(1)
print(z.shape)  # (8, 64)`,
      },
      {
        type: "code",
        title: "Keras 对照（NHWC）",
        lang: "python",
        code: `import tensorflow as tf
x = tf.random.normal((8, 224, 224, 3))  # NHWC
y = tf.keras.layers.Conv2D(64, 3, padding='same', strides=2)(x)
print(y.shape)  # (8, 112, 112, 64)`,
      },
      {
        type: "tip",
        body: `看到 RuntimeError: size mismatch，先查：①布局是否 NCHW ②池化后 H×W ③in_channels 是否等于上一层 out_channels。`,
      },
      {
        type: "quiz",
        questions: [
          q("t1", "PyTorch 默认图像张量布局？", ["NHWC", "NCHW", "CHWN", "HNWC"], 1, "N=batch, C=channel, H/W=空间。"),
          q("t2", "特征图的「通道」通常表示？", ["图片数量", "不同滤波器的空间响应", "只表示 RGB", "学习率"], 1, "每个通道是一种特征响应图。"),
          q("t3", "AdaptiveAvgPool2d(1) 把 (N,C,H,W) 变成？", ["(N,C,1,1) 再可 flatten 成 (N,C)", "(N,H,W)", "(C,)", "(N,H*W)"], 0, "全局平均池化压空间维。"),
        ],
      },
    ],
  },
  {
    slug: "convolution",
    title: "卷积运算详解",
    summary: "点积、偏置、可学习滤波器与互相关。",
    level: "入门",
    track: "基础",
    minutes: 14,
    official: "https://cs231n.github.io/convolutional-networks/#conv",
    blocks: [
      {
        type: "text",
        title: "数学定义（离散 2D）",
        body: `对单通道输入 X、核 K（大小 k_h × k_w），无 padding、stride=1：

Y[i, j] = Σ_u Σ_v X[i+u, j+v] · K[u, v] + b

深度学习框架里的 Conv 常常是「互相关」（不翻转核），和信号处理教科书的严格卷积差一个核翻转；训练里核可学习，翻转与否不影响表达能力，但实现更简单。

多通道时：对每个输入通道各有一个 k×k 核，结果相加，得到一个输出通道；再重复 Cout 次。`,
      },
      {
        type: "text",
        title: "完整数值例子（务必手算一遍）",
        body: `输入 4×4：
[[1, 2, 0, 1],
 [0, 1, 3, 2],
 [2, 0, 1, 0],
 [1, 1, 0, 2]]

核 3×3（竖直边缘）：
[[-1, 0, 1],
 [-1, 0, 1],
 [-1, 0, 1]]

左上角输出 Y[0,0]：
1*(-1)+2*0+0*1 + 0*(-1)+1*0+3*1 + 2*(-1)+0*0+1*1
= -1 + 0 + 0 + 0 + 0 + 3 + -2 + 0 + 1 = 1

输出是 2×2。建议你自己算完另外三个位置，再对照下方 Demo。`,
      },
      {
        type: "text",
        title: "训练时核在学什么",
        body: `损失对 Y 的梯度会回传到 K 与 X（链式法则）。K 的梯度 ∝ 输入 patch 与上游梯度的相关。多轮以后，核不再是随机噪声，而变成任务相关的检测器。

第一层可视化时，常看到彩色的方向敏感滤波器——这与 Gabor 等经典滤波器类似，但是数据学出来的。`,
      },
      {
        type: "code",
        title: "可对照的完整实现",
        lang: "python",
        code: `import numpy as np

def conv2d(x, k, bias=0.0):
    H, W = x.shape
    kh, kw = k.shape
    out = np.zeros((H - kh + 1, W - kw + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = np.sum(x[i:i+kh, j:j+kw] * k) + bias
    return out

x = np.array([[1,2,0,1],[0,1,3,2],[2,0,1,0],[1,1,0,2]], float)
k = np.array([[-1,0,1],[-1,0,1],[-1,0,1]], float)
print(conv2d(x, k))  # 左上角应为 1.0`,
      },
      {
        type: "code",
        title: "PyTorch 对照",
        lang: "python",
        code: `import torch
import torch.nn.functional as F
x = torch.tensor([[[[1,2,0,1],[0,1,3,2],[2,0,1,0],[1,1,0,2]]]], dtype=torch.float32)
w = torch.tensor([[[[-1,0,1],[-1,0,1],[-1,0,1]]]], dtype=torch.float32)
print(F.conv2d(x, w))  # (1,1,2,2)`,
      },
      { type: "demo", kind: "convolution", title: "动手：拖动核位置看响应",
        hint: "把窗口移到高对比边缘处，响应绝对值通常更大" },
      { type: "demo", kind: "filters", title: "动手：经典边缘核效果" },
      {
        type: "tip",
        body: `框架里 bias 默认常开。若后面接 BatchNorm，很多人会设 bias=False，因为 BN 自带可学习 shift。`,
      },
      {
        type: "quiz",
        questions: [
          q("c1", "卷积输出一个位置的值等于？", ["最大值池化", "局部 patch 与核的点积 + bias", "全局平均", "Softmax"], 1, "加权求和。"),
          q("c2", "训练时卷积核会？", ["永远固定为 Sobel", "通过梯度更新", "只能是 3×3", "只能检测颜色"], 1, "参数可学习。"),
          q("c3", "输入 5×5、核 3×3、valid、s=1，输出空间尺寸？", ["5×5", "3×3", "4×4", "1×1"], 1, "5-3+1=3。"),
        ],
      },
    ],
  },
  {
    slug: "padding-stride",
    title: "Padding 与 Stride",
    summary: "输出尺寸公式、same/valid、下采样。",
    level: "入门",
    track: "基础",
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "输出尺寸公式（背下来）",
        body: `一维/二维每个空间维独立计算：

out = floor( (in + 2*p - k) / s ) + 1

· in：输入边长
· p：每侧 padding 像素（对称时）
· k：kernel
· s：stride

例子：in=8, k=3, p=1, s=2 → floor((8+2-3)/2)+1 = floor(7/2)+1 = 4

面试默写这公式 + 手算两题，基本稳。`,
      },
      {
        type: "text",
        title: "Padding 策略",
        body: `· valid：p=0，特征图逐渐变小，边缘信息参与次数更少
· same（口语）：希望 s=1 时 out≈in。对奇数核，p=(k-1)/2，如 k=3→p=1，k=5→p=2
· 反射/复制 padding：比补 0 更少边界伪影，分割任务常见

注意：框架的 padding='same' 在 stride>1 时语义要查文档，别想当然。`,
      },
      {
        type: "text",
        title: "Stride 的作用",
        body: `s=1：稠密扫描，空间尺寸（在 same 时）保持
s=2：输出大约减半，类似下采样，感受野增长速度变快，计算量下降

现代网络常用「stride 卷积」替代部分池化做下采样（ResNet 的第一层、部分 stage 过渡）。`,
      },
      {
        type: "code",
        title: "PyTorch 保尺寸 vs 减半",
        lang: "python",
        code: `import torch, torch.nn as nn
x = torch.randn(1, 3, 224, 224)
print(nn.Conv2d(3, 64, 3, 1, 1)(x).shape)  # 1,64,224,224
print(nn.Conv2d(3, 64, 3, 2, 1)(x).shape)  # 1,64,112,112`,
      },
      { type: "demo", kind: "padding-stride", title: "动手：调 p / s / k 看输出形状",
        hint: "改三个滑杆，对照公式验证" },
      { type: "demo", kind: "challenge", title: "闯关：输出尺寸速算" },
      {
        type: "tip",
        body: `奇数边长 + stride=2 时，floor 规则可能导致「不能整除」的尺寸，组网络时用假数据推一遍 shape。`,
      },
      {
        type: "quiz",
        questions: [
          q("p1", "stride=2 的常见作用？", ["增加通道", "空间下采样", "提高分辨率", "去掉激活"], 1, "输出大约减半。"),
          q("p2", "3×3 same 卷积（s=1）常用 padding？", ["0", "1", "3", "5"], 1, "p=(k-1)/2。"),
          q("p3", "in=28,k=5,p=0,s=1 的 out？", ["24", "28", "23", "32"], 0, "floor((28-5)/1)+1=24。"),
        ],
      },
    ],
  },
  {
    slug: "pooling",
    title: "池化层",
    summary: "Max / Avg / GAP：降采样与平移鲁棒。",
    level: "入门",
    track: "基础",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "池化在做什么",
        body: `池化在局部窗口上做聚合：
· MaxPool：取最大值——保留最强激活，常用 2×2 s=2
· AvgPool：取平均——更平滑
· AdaptiveAvgPool2d((1,1)) / Global Average Pooling：整图平均成 (N,C,1,1)

效果：减小特征图、降低计算、增大感受野、对微小平移更鲁棒。Max 对「是否存在某模式」敏感；Avg 更温和。`,
      },
      {
        type: "text",
        title: "现代趋势",
        body: `ResNet 之后很多设计用 stride=2 的卷积做下采样，池化变少。分类头仍广泛使用 GAP 替代大全连接（更少参数、更强空间聚合）。

检测/分割里下采样要谨慎：丢太多空间分辨率会伤小目标。`,
      },
      {
        type: "code",
        title: "PyTorch 常用写法",
        lang: "python",
        code: `import torch.nn as nn
nn.MaxPool2d(kernel_size=2, stride=2)
nn.AvgPool2d(2)
nn.AdaptiveAvgPool2d((1, 1))  # GAP`,
      },
      { type: "demo", kind: "pooling", title: "动手：Max vs Avg 2×2" },
      {
        type: "tip",
        body: `MaxPool 的反向传播只把梯度回传到窗口内最大值的位置；Avg 则均分。`,
      },
      {
        type: "quiz",
        questions: [
          q("po1", "MaxPool 取的是？", ["窗口平均", "窗口最大值", "窗口中位数", "窗口和"], 1, "突出最强激活。"),
          q("po2", "GAP 常用于？", ["输入增强", "接分类头前把空间压成向量", "卷积初始化", "学习率衰减"], 1, "AdaptiveAvgPool2d(1)。"),
        ],
      },
    ],
  },
  {
    slug: "activation",
    title: "激活函数",
    summary: "非线性、ReLU 家族与梯度问题。",
    level: "入门",
    track: "基础",
    minutes: 11,
    blocks: [
      {
        type: "text",
        title: "为什么必须有非线性",
        body: `任意多个线性层复合仍是一个线性变换：W3(W2(W1 x)) = W'x。没有非线性，再深的「卷积栈」也只是一个大线性滤波，无法形成层次复杂特征。`,
      },
      {
        type: "text",
        title: "ReLU 及其变体",
        body: `· ReLU: max(0,x) — 简单、稀疏、正半轴梯度恒 1，CNN 默认
· 死 ReLU：某单元长期负输入，梯度为 0，可能「坏死」。可用 LeakyReLU / 调初始化 / 调 lr 缓解
· GELU / SiLU(Swish)：平滑，Transformer 与现代 CNN（ConvNeXt）常见
· Sigmoid/Tanh：易饱和，深层 CNN 隐藏层已少用

选择经验：视觉骨干默认 ReLU 或 GELU；不要无脑上复杂激活指望涨点。`,
      },
      {
        type: "code",
        title: "常用写法",
        lang: "python",
        code: `import torch.nn as nn
nn.ReLU(inplace=True)
nn.GELU()
nn.SiLU()
# 典型块：Conv → BN → ReLU`,
      },
      { type: "demo", kind: "activation", title: "动手：对比激活曲线" },
      {
        type: "tip",
        body: `若 loss 很快变 NaN，除了 lr 过大，也检查初始化与是否错误地对 logits 做了多次 softmax。`,
      },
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
    summary: "4D 核、参数量与 1×1 卷积。",
    level: "入门",
    track: "基础",
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "核是四维的",
        body: `PyTorch Conv2d(Cin, Cout, k) 的 weight 形状：(Cout, Cin, k, k)

对某个输出通道 c_out：
Y[c_out] = Σ_{c_in} Conv2D(X[c_in], K[c_out, c_in]) + bias[c_out]

也就是：每个输出通道都有一组「跨全部输入通道」的三维核，先分别卷再相加。`,
      },
      {
        type: "text",
        title: "参数量公式（面试高频）",
        body: `含 bias：params = Cout × (Cin × k × k + 1)

例：Conv2d(3, 64, 3) → 64×(3×3×3+1)=1792
Conv2d(512, 512, 3) → 512×(512×9+1)≈2.36M

1×1 卷积：params = Cout × (Cin + 1)，用于通道升降维、跨通道混合。`,
      },
      {
        type: "text",
        title: "分组卷积预告",
        body: `· groups=Cin=Cout 时变成 depthwise：每个通道独立卷
· MobileNet：depthwise 3×3 + pointwise 1×1，算力大幅下降`,
      },
      {
        type: "code",
        title: "参数量计算",
        lang: "python",
        code: `import torch.nn as nn
m = nn.Conv2d(16, 32, 3, padding=1)
print(m.weight.shape)  # (32, 16, 3, 3)
print(sum(p.numel() for p in m.parameters()))  # 4640`,
      },
      { type: "demo", kind: "multi-channel", title: "动手：多通道加权合成直觉",
        hint: "调 RGB 权重，理解「多通道响应再相加」" },
      {
        type: "tip",
        body: `in_channels 必须等于上一层输出通道。Transfer learning 换输入通道时要改第一层或复制权重。`,
      },
      {
        type: "quiz",
        questions: [
          q("m1", "Conv2d(16, 32, 3) 的 weight shape？", ["(3,3)", "(32,16,3,3)", "(16,32,3,3)", "(32,3,3)"], 1, "PyTorch: (out,in,k,k)。"),
          q("m2", "1×1 卷积的主要用途？", ["只能模糊", "通道降维/升维与跨通道混合", "必须配合池化", "不能有 bias"], 1, "pointwise。"),
        ],
      },
    ],
  },
  {
    slug: "receptive-field",
    title: "感受野",
    summary: "输出像素能看到原图多大区域。",
    level: "进阶",
    track: "结构",
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "定义",
        body: `感受野（Receptive Field）：输出特征图上一个单元，反推回输入时覆盖的区域大小。

分类要够大的感受野才能「看到整只猫」；检测小目标时，过大的有效感受野可能让小物体信号被淹没——需要 FPN 等多尺度设计。`,
      },
      {
        type: "text",
        title: "堆叠 3×3 的经典账",
        body: `stride=1、无空洞时：
· 1 层 3×3：RF=3
· 2 层 3×3：RF=5
· 3 层 3×3：RF=7
规律：每加一层 3×3，RF 增加 2。

两个 3×3 相对一个 5×5：参数更省，且多一次非线性。这是 VGG 的核心动机之一。`,
      },
      {
        type: "text",
        title: "Stride / 池化会放大增长",
        body: `下采样后，高层一个像素对应原图更大区域。粗算可递推：
RF_new = RF_old + (k-1) * jump
jump_new = jump_old * stride

有空洞卷积（dilation）时，有效核大小 k_eff = k + (k-1)*(d-1)。`,
      },
      { type: "demo", kind: "receptive", title: "动手：层数与感受野" },
      {
        type: "tip",
        body: `理论 RF 是上界；有效感受野往往呈高斯集中在中心，比理论值更小。`,
      },
      {
        type: "quiz",
        questions: [
          q("r1", "两个 3×3 堆叠（s=1）感受野？", ["3", "5", "6", "9"], 1, "3+3-1=5。"),
          q("r2", "为何常用堆叠 3×3 而非直接 7×7？", ["参数更少且非线性更多", "7×7 不可导", "3×3 不能检测边缘", "只能用在 NLP"], 0, "VGG 论点。"),
        ],
      },
    ],
  },
  {
    slug: "batch-norm",
    title: "Batch Normalization",
    summary: "训练/推理差异、与 Conv 的组合。",
    level: "进阶",
    track: "结构",
    minutes: 11,
    blocks: [
      {
        type: "text",
        title: "在做什么",
        body: `对一个 mini-batch 内、每个通道的激活做标准化：减均值、除标准差，再乘可学习 γ、加 β。

CNN 里 BatchNorm2d 的统计维度是 (N,H,W) 上每个 channel 一套。它能让优化更稳、允许更大学习率，曾是训练深层 CNN 的标配。`,
      },
      {
        type: "text",
        title: "训练 vs 推理（必考）",
        body: `· 训练：用当前 batch 的均值方差，并更新 running_mean / running_var
· 推理：使用 running 统计，保证 deterministic、与 batch 组成无关

因此：验证/测试必须 model.eval()！忘了 eval 是「训练很好、验证乱跳」的常见元凶。`,
      },
      {
        type: "text",
        title: "和 bias、小 batch",
        body: `Conv + BN 时常 bias=False（BN 的 β 可替代）。
小 batch（如检测 batch=2）时 BN 统计很噪，可改用 SyncBN、GroupNorm、LayerNorm（ConvNeXt）。`,
      },
      {
        type: "code",
        title: "常见 Conv-BN-ReLU",
        lang: "python",
        code: `import torch.nn as nn
def conv_bn_relu(cin, cout, s=1):
    return nn.Sequential(
        nn.Conv2d(cin, cout, 3, stride=s, padding=1, bias=False),
        nn.BatchNorm2d(cout),
        nn.ReLU(inplace=True),
    )`,
      },
      {
        type: "tip",
        body: `导出 ONNX/部署时，BN 常与 Conv 融合（fold）成单层，加速推理。`,
      },
      {
        type: "quiz",
        questions: [
          q("b1", "BN 主要帮助？", ["增大模型参数", "稳定分布、加速收敛", "自动标注", "替换损失"], 1, "平滑优化景观。"),
          q("b2", "推理时 BN 使用？", ["当前 batch 统计", "running mean/var", "随机统计", "关掉 γ"], 1, "eval 模式。"),
        ],
      },
    ],
  },
  {
    slug: "dropout-reg",
    title: "正则化：Dropout 与权重衰减",
    summary: "防过拟合的工具箱与优先级。",
    level: "进阶",
    track: "结构",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "过拟合的信号",
        body: `训练 acc 持续升、验证 acc 停滞或下降；训练 loss << 验证 loss。CNN 参数量大、数据不足时极易发生。`,
      },
      {
        type: "text",
        title: "工具箱（按常见有效性）",
        body: `1) 更多数据 / 更准的标注
2) 数据增强（往往比盲目加大 Dropout 更有效）
3) Weight decay（AdamW 的解耦权重衰减）
4) Early stopping
5) Dropout / DropBlock / 随机深度
6) 更小模型或蒸馏

Dropout：训练时以概率 p 置零激活，推理时缩放。全连接头常用；特征图上可用 Dropout2d/DropBlock。`,
      },
      {
        type: "code",
        title: "PyTorch",
        lang: "python",
        code: `opt = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.05)
nn.Dropout(0.2)
nn.Dropout2d(0.1)  # 整通道置零`,
      },
      {
        type: "tip",
        body: `先把增强和 weight decay 做好，再调 Dropout。p 过大可能直接欠拟合。`,
      },
      {
        type: "quiz",
        questions: [
          q("d1", "Dropout 在训练时？", ["随机置零部分激活", "增大学习率", "改变核尺寸", "关闭 BN"], 0, "降低共适应。"),
          q("d2", "验证集损失上升而训练损失下降，优先怀疑？", ["欠拟合", "过拟合", "学习率太小", "batch 太大"], 1, "泛化变差。"),
        ],
      },
    ],
  },
  {
    slug: "lenet",
    title: "LeNet-5",
    summary: "CNN 鼻祖：卷积-池化-全连接范式。",
    level: "进阶",
    track: "经典网络",
    minutes: 11,
    blocks: [
      {
        type: "text",
        title: "历史位置",
        body: `LeNet-5（LeCun et al.）用于手写数字，奠定了「Conv → 下采样 → Conv → 下采样 → FC → Softmax」流水线。今天看它很小，但范式影响了之后 20 年。`,
      },
      {
        type: "text",
        title: "结构要点",
        body: `· 输入灰度图（如 32×32）
· 卷积提取局部特征
· 池化降采样
· 全连接做分类

现代改动：ReLU 替 Sigmoid/Tanh，MaxPool 替部分 AvgPool，GAP 替大 FC。`,
      },
      {
        type: "code",
        title: "迷你 LeNet 风格",
        lang: "python",
        code: `import torch.nn as nn
class TinyLeNet(nn.Module):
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
      { type: "demo", kind: "architecture", title: "动手：堆叠层看形状变化" },
      {
        type: "quiz",
        questions: [
          q("l1", "LeNet 主要贡献？", ["发明 Transformer", "奠定 CNN 流水线范式", "提出 ResNet", "发明 Adam"], 1, "早期成功视觉 CNN。"),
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
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "为什么是转折点",
        body: `AlexNet 在 ILSVRC 2012 大幅刷新成绩，证明：大数据 + GPU + 深度 CNN 可行。关键工程点：ReLU、Dropout、数据增强、重叠池化、当时的双 GPU 模型并行。`,
      },
      {
        type: "text",
        title: "今天还该学什么",
        body: `网络结构本身已过时，但「增强 + 正则 + 更深更宽 + 算力」的方法论仍在。读经典是为了理解演进，不是为了生产上部署 AlexNet。`,
      },
      {
        type: "quiz",
        questions: [
          q("al1", "AlexNet 证明了？", ["SVM 永远最强", "深度 CNN + GPU 可大幅刷新精度", "只能处理 28×28", "不需要增强"], 1, "深度学习视觉转折。"),
        ],
      },
    ],
  },
  {
    slug: "vgg",
    title: "VGG：全部用 3×3",
    summary: "深度与简洁：重复 3×3 块。",
    level: "进阶",
    track: "经典网络",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "设计哲学",
        body: `VGG 把结构规则化：几乎全是 3×3 卷积，通道 64→128→256→512 倍增，若干次 MaxPool。清晰、易迁移，曾是特征提取默认 backbone。代价是参数量和计算量大（FC 层尤其重）。`,
      },
      {
        type: "text",
        title: "两个 3×3 vs 一个 5×5（面试点）",
        body: `感受野同为 5：参数 2×9×C² vs 25×C²；且多一层 ReLU。这是「小卷积堆叠」的标准论据。`,
      },
      {
        type: "tip",
        body: `今天用 VGG 做骨干较少；但其「模块化重复块」思想被 ResNet/ConvNeXt 继承。`,
      },
      {
        type: "quiz",
        questions: [
          q("v1", "VGG 的核心设计？", ["Inception 分支", "重复 3×3 卷积块", "残差捷径", "深度可分离"], 1, "简洁堆叠。"),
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
    minutes: 14,
    official: "https://arxiv.org/abs/1512.03385",
    blocks: [
      {
        type: "text",
        title: "退化问题与残差",
        body: `实验发现：单纯加深网络，训练误差反而变差——不是简单过拟合，而是优化困难。ResNet 让层学习残差 F(x)，输出 y = F(x) + x。

若最优是恒等，F 学 0 即可；梯度也可沿捷径直通，缓解消失。`,
      },
      {
        type: "text",
        title: "BasicBlock vs Bottleneck",
        body: `· Basic：两个 3×3（ResNet-18/34）
· Bottleneck：1×1 降维 → 3×3 → 1×1 升维（ResNet-50/101/152），省算力

维度不匹配（通道变或 stride=2）时捷径用 1×1 卷积投影。`,
      },
      {
        type: "code",
        title: "残差块示意",
        lang: "python",
        code: `import torch.nn.functional as F
def basic_block_forward(x, conv_path, shortcut=None):
    identity = x if shortcut is None else shortcut(x)
    out = conv_path(x)
    return F.relu(out + identity)`,
      },
      {
        type: "code",
        title: "torchvision 一键",
        lang: "python",
        code: `from torchvision import models
import torch.nn as nn
m = models.resnet18(weights='IMAGENET1K_V1')
m.fc = nn.Linear(m.fc.in_features, 10)`,
      },
      { type: "demo", kind: "architecture", title: "动手：深度与形状" },
      {
        type: "tip",
        body: `残差不是「随便相加」：训练稳定性还依赖初始化、BN、学习率。Pre-act ResNet 把 BN-ReLU 放在卷积前，也是重要变体。`,
      },
      {
        type: "quiz",
        questions: [
          q("re1", "残差连接的输出？", ["F(x) 替换 x", "F(x)+x", "F(x)*x", "只拼接"], 1, "恒等捷径 + 残差。"),
          q("re2", "ResNet 主要解决？", ["数据标注", "深层退化/难优化", "GPU 价格", "池化不可导"], 1, "让深度可用。"),
          q("re3", "Bottleneck 的 1×1 卷积作用？", ["装饰", "降维/升维以省 3×3 算力", "替代 Softmax", "只能用于 NLP"], 1, "通道压缩再恢复。"),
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
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "四条演进路线",
        body: `1) 多尺度：Inception 并行 1×1/3×3/5×5/池化
2) 移动端高效：MobileNet 深度可分离；ShuffleNet 通道混洗
3) 复合缩放：EfficientNet 同时缩放深度/宽度/分辨率
4) 现代化训练：ConvNeXt 把 ViT 的训练配方与宏观设计搬回纯 CNN

选型：服务器高精度 → ResNet/ConvNeXt/EfficientNet；手机/嵌入式 → MobileNetV3。`,
      },
      {
        type: "text",
        title: "深度可分离卷积复杂度",
        body: `标准卷积 ∝ H·W·Cin·Cout·k·k
Depthwise + Pointwise ∝ H·W·Cin·k·k + H·W·Cin·Cout
当 k=3、Cout 大时节省显著。`,
      },
      {
        type: "code",
        title: "Depthwise separable 示意",
        lang: "python",
        code: `import torch.nn as nn
class DWSeparable(nn.Module):
    def __init__(self, cin, cout, k=3, s=1):
        super().__init__()
        p = k // 2
        self.dw = nn.Conv2d(cin, cin, k, s, p, groups=cin, bias=False)
        self.pw = nn.Conv2d(cin, cout, 1, bias=False)
        self.bn = nn.BatchNorm2d(cout)
        self.act = nn.ReLU(inplace=True)
    def forward(self, x):
        return self.act(self.bn(self.pw(self.dw(x))))`,
      },
      {
        type: "quiz",
        questions: [
          q("mo1", "MobileNet 关键思想？", ["更大全连接", "深度可分离卷积降算力", "去掉非线性", "只用 11×11"], 1, "dw+pw。"),
          q("mo2", "EfficientNet 的复合缩放指？", ["只加层数", "深度/宽度/分辨率一起缩放", "只增 batch", "只改激活"], 1, "compound scaling。"),
        ],
      },
    ],
  },
  {
    slug: "train-loop",
    title: "训练循环",
    summary: "forward → loss → backward → step 全流程。",
    level: "实战",
    track: "训练",
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "标准一步（背诵级）",
        body: `1. 取 batch (x,y)
2. model.train()
3. optimizer.zero_grad()（或 set_to_none=True）
4. logits = model(x)
5. loss = criterion(logits, y)
6. loss.backward()
7. 可选：梯度裁剪 clip_grad_norm_
8. optimizer.step()
9. 记录 loss / acc

验证：model.eval() + torch.no_grad()，不要 step。`,
      },
      {
        type: "text",
        title: "先过拟合一小撮数据",
        body: `管道调试黄金法则：在 1～2 个 batch 上把训练准确率刷到接近 100%。若做不到，说明 bug 在模型/标签/损失/学习率，别急着调增强。`,
      },
      {
        type: "code",
        title: "完整一步",
        lang: "python",
        code: `model.train()
for x, y in loader:
    opt.zero_grad(set_to_none=True)
    logits = model(x.cuda())
    loss = criterion(logits, y.cuda())
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step()`,
      },
      { type: "demo", kind: "train-toy", title: "动手：学习率与损失曲线直觉" },
      {
        type: "quiz",
        questions: [
          q("tr1", "zero_grad 的作用？", ["初始化权重", "清空上一步梯度", "关闭 dropout", "切换 GPU"], 1, "避免梯度累加。"),
          q("tr2", "验证时应？", ["model.train() 且 step", "model.eval() 且 no_grad", "增大学习率", "打乱标签"], 1, "BN/Dropout 状态 + 省显存。"),
        ],
      },
    ],
  },
  {
    slug: "loss-optim",
    title: "损失与优化器",
    summary: "CE、SGD、AdamW、学习率日程。",
    level: "实战",
    track: "训练",
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "损失选型",
        body: `· 多分类单标签：CrossEntropyLoss（吃 logits，内含 log-softmax）
· 多标签：BCEWithLogitsLoss
· 分割：CE / Dice / 组合
· 标签平滑：label_smoothing=0.1 常能微涨泛化

切勿对已 softmax 的概率再接 CrossEntropy（除非用 NLLLoss 对 log-prob）。`,
      },
      {
        type: "text",
        title: "优化器与学习率",
        body: `· SGD + momentum 0.9：经典，泛化往往好，需调 lr 与日程
· AdamW：自适应 + 解耦 weight decay，收敛快，CV/NLP 都常用
· 学习率：第一超参。过大震荡/NaN，过小爬行
· 日程：Step、Cosine、Warmup+Cosine 是标配`,
      },
      {
        type: "code",
        title: "常见配置",
        lang: "python",
        code: `import torch.nn as nn, torch
criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
opt = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.05)
sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=epochs)`,
      },
      { type: "demo", kind: "train-toy", title: "动手：学习率档位" },
      {
        type: "quiz",
        questions: [
          q("lo1", "多分类常用损失？", ["仅 MSE", "CrossEntropy", "仅 L1", "Hinge only"], 1, "配合 logits。"),
          q("lo2", "AdamW 相对 Adam 的重要改动？", ["去掉动量", "解耦权重衰减", "不能用于 CNN", "必须 fp16"], 1, "weight decay 正确施加。"),
        ],
      },
    ],
  },
  {
    slug: "data-aug",
    title: "数据增强",
    summary: "分类增强、检测注意点、Normalize。",
    level: "实战",
    track: "训练",
    minutes: 11,
    blocks: [
      {
        type: "text",
        title: "为什么有效",
        body: `增强在不改标签语义的前提下引入合理变化，等效扩充数据，强迫模型学习不变性（平移、光照、尺度）。小数据时往往比改网络结构更涨点。`,
      },
      {
        type: "text",
        title: "分类常用配方",
        body: `训练：RandomResizedCrop、HorizontalFlip、ColorJitter、RandAugment
测试：Resize + CenterCrop
最后：ToTensor + Normalize(mean,std) — mean/std 用 ImageNet 或自己数据集统计

医学影像、OCR、卫星图：翻转/颜色可能破坏语义，必须按领域约束。`,
      },
      {
        type: "code",
        title: "torchvision",
        lang: "python",
        code: `from torchvision import transforms as T
train_tf = T.Compose([
    T.RandomResizedCrop(224),
    T.RandomHorizontalFlip(),
    T.ColorJitter(0.2, 0.2, 0.2, 0.1),
    T.ToTensor(),
    T.Normalize([0.485,0.456,0.406],[0.229,0.224,0.225]),
])`,
      },
      {
        type: "quiz",
        questions: [
          q("da1", "随机水平翻转适合？", ["所有 OCR 文字", "多数自然物体分类", "必须关掉", "只用于测试集"], 1, "注意方向敏感任务。"),
          q("da2", "Normalize 的作用？", ["增加分辨率", "稳定输入尺度，匹配预训练统计", "替换 BN", "自动标注"], 1, "减均值除标准差。"),
        ],
      },
    ],
  },
  {
    slug: "transfer",
    title: "迁移学习",
    summary: "预训练、冻层、分层学习率。",
    level: "实战",
    track: "训练",
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "标准配方",
        body: `1) 加载 ImageNet 预训练骨干
2) 替换分类头为 num_classes
3) 小数据：先冻结 backbone，只训头（lr 可稍大）
4) 再解冻，用更小 lr 微调全部或最后几个 stage
5) 增强 + 早停 + 验证集挑 checkpoint

域差很大（显微、医疗）时，预训练仍常有用，但可能需要更多解冻与更强增强。`,
      },
      {
        type: "code",
        title: "torchvision 迁移",
        lang: "python",
        code: `from torchvision import models
import torch.nn as nn
m = models.resnet18(weights='IMAGENET1K_V1')
for p in m.parameters():
    p.requires_grad = False
m.fc = nn.Linear(m.fc.in_features, num_classes)
opt = torch.optim.AdamW(m.fc.parameters(), lr=1e-3)
# 微调：解冻 + 分组 lr
for p in m.parameters():
    p.requires_grad = True
opt = torch.optim.AdamW([
    {'params': m.layer4.parameters(), 'lr': 1e-4},
    {'params': m.fc.parameters(), 'lr': 1e-3},
], weight_decay=0.01)`,
      },
      { type: "demo", kind: "transfer", title: "动手：冻结层与可训练参数量" },
      {
        type: "quiz",
        questions: [
          q("tf1", "迁移学习常见第一步？", ["随机初始化全部", "加载预训练并改分类头", "删除所有卷积", "只用测试集"], 1, "复用通用视觉特征。"),
          q("tf2", "微调时学习率通常？", ["比从头训练更大", "比从头训练更小", "必须为 1.0", "必须为 0"], 1, "避免破坏预训练特征。"),
        ],
      },
    ],
  },
  {
    slug: "evaluation",
    title: "评估指标",
    summary: "Accuracy 陷阱、F1、混淆矩阵。",
    level: "实战",
    track: "训练",
    minutes: 11,
    blocks: [
      {
        type: "text",
        title: "别只看准确率",
        body: `类别 99:1 时，永远预测多数类也能 99% acc，但少数类 Recall=0。必须看：
· 混淆矩阵
· Precision / Recall / F1（宏平均 vs 微平均）
· 每类 AP；检测用 mAP；分割用 mIoU

阈值可调任务：画 PR 曲线，按业务选工作点（更怕漏检还是误报）。`,
      },
      {
        type: "code",
        title: "简要计算",
        lang: "python",
        code: `precision = TP / (TP + FP + 1e-8)
recall    = TP / (TP + FN + 1e-8)
f1 = 2 * precision * recall / (precision + recall + 1e-8)`,
      },
      { type: "demo", kind: "metrics", title: "动手：不均衡下的指标陷阱" },
      {
        type: "quiz",
        questions: [
          q("ev1", "正负 99:1 时 99% 准确率可能？", ["一定很好", "模型可能全预测多数类", "等于 F1=0.99", "无需验证"], 1, "看少数类召回。"),
        ],
      },
    ],
  },
  {
    slug: "common-bugs",
    title: "训练常见坑",
    summary: "不收敛、维度错误、train/eval、标签问题。",
    level: "实战",
    track: "训练",
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "排障清单（请收藏）",
        body: `【Loss 不降 / NaN】
· lr 过大或过小；试试 1e-3 / 3e-4 / 1e-4
· 标签越界、标签与图像错位
· 忘记 zero_grad 或 step
· 输入未 Normalize 或与预训练均值不一致
· 混用了 logits 与概率的损失

【过拟合】增强、weight decay、早停、更多数据、更小模型

【维度错误】NCHW 搞反；Linear 输入 ≠ C*H*W；in_channels 不匹配

【训练好验证差】忘了 model.eval()；验证集也做了强随机增强；数据泄漏

【好习惯】先在 1 个 batch 上过拟合；固定种子；用 tensorboard/wandb 看曲线`,
      },
      {
        type: "tip",
        body: `90% 的「算法不行」其实是数据管道或 train/eval 模式问题。先怀疑自己的 loader。`,
      },
      {
        type: "quiz",
        questions: [
          q("cb1", "验证前应？", ["model.train()", "model.eval() 且 no_grad", "增大 dropout", "随机打乱标签"], 1, "固定 BN、关 Dropout。"),
          q("cb2", "CrossEntropyLoss 的输入通常是？", ["已 softmax 的概率", "原始 logits", "one-hot 必须", "只能二分类"], 1, "内部 log-softmax。"),
        ],
      },
    ],
  },
  {
    slug: "pytorch-cnn",
    title: "PyTorch 实现完整 CNN",
    summary: "可运行的小模型 + 训练骨架 + 存档。",
    level: "实战",
    track: "工程化",
    minutes: 14,
    official: "https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html",
    blocks: [
      {
        type: "text",
        title: "最小闭环",
        body: `Dataset/DataLoader → Model → Loss → Optimizer → 训练循环 → 验证 → torch.save。
把超参集中配置，把 best val metric 的权重存下来。`,
      },
      {
        type: "code",
        title: "SmallCNN + 训练骨架",
        lang: "python",
        code: `import torch
import torch.nn as nn

class SmallCNN(nn.Module):
    def __init__(self, n_classes=10):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(3, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(64, 128, 3, padding=1), nn.BatchNorm2d(128), nn.ReLU(),
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(128, n_classes),
        )
    def forward(self, x):
        return self.net(x)

def train_one_epoch(model, loader, opt, criterion, device):
    model.train()
    total = 0.0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        opt.zero_grad(set_to_none=True)
        loss = criterion(model(x), y)
        loss.backward()
        opt.step()
        total += loss.item() * x.size(0)
    return total / len(loader.dataset)

device = 'cuda' if torch.cuda.is_available() else 'cpu'
model = SmallCNN(10).to(device)
opt = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.05)
criterion = nn.CrossEntropyLoss()
# for epoch in range(epochs):
#     tr = train_one_epoch(...)
#     torch.save({'model': model.state_dict(), 'epoch': epoch}, 'ckpt.pt')`,
      },
      {
        type: "tip",
        body: `num_workers、pin_memory、混合精度（torch.cuda.amp）是速度三大件；先正确再谈快。`,
      },
      {
        type: "quiz",
        questions: [
          q("pt1", "保存推理权重通常存？", ["整个 DataLoader", "state_dict", "只有 loss", "随机种子即可"], 1, "model.state_dict()。"),
          q("pt2", "AdaptiveAvgPool2d(1) 后 Linear 的 in_features？", ["H*W", "最后一层通道数 C", "batch size", "类别数"], 1, "空间已压成 1×1。"),
        ],
      },
    ],
  },
  {
    slug: "keras-cnn",
    title: "Keras / TensorFlow 速写",
    summary: "Sequential 快速搭建与 channels_last。",
    level: "实战",
    track: "工程化",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "和 PyTorch 的思维差异",
        body: `Keras 更偏「声明式」：组 layers → compile → fit。默认 NHWC。from_logits=True 时 Dense 不要再 softmax（与 CE 重复）。`,
      },
      {
        type: "code",
        title: "Keras Sequential",
        lang: "python",
        code: `from tensorflow import keras
from tensorflow.keras import layers

model = keras.Sequential([
    layers.Input(shape=(32, 32, 3)),
    layers.Conv2D(32, 3, padding='same', activation='relu'),
    layers.MaxPool2D(),
    layers.Conv2D(64, 3, padding='same', activation='relu'),
    layers.MaxPool2D(),
    layers.GlobalAveragePooling2D(),
    layers.Dense(10),
])
model.compile(
    optimizer=keras.optimizers.Adam(3e-4),
    loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),
    metrics=['accuracy'],
)`,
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
    summary: "ONNX、融合 BN、量化直觉。",
    level: "实战",
    track: "工程化",
    minutes: 11,
    blocks: [
      {
        type: "text",
        title: "路径图",
        body: `训练框架 → 导出 ONNX / TorchScript / TensorRT engine → 服务端或移动端运行时。
要点：固定输入 shape 或设 dynamic axes；eval 模式；与训练预处理一致（含 Normalize）。`,
      },
      {
        type: "text",
        title: "量化与加速",
        body: `· FP16/BF16：易用，加速明显
· INT8 动态/静态量化：更小更快，需校准数据
· 部署前做与 PyTorch 的数值对齐测试（同一张图 logits 差多少）`,
      },
      {
        type: "code",
        title: "导出 ONNX",
        lang: "python",
        code: `import torch
model.eval()
dummy = torch.randn(1, 3, 224, 224)
torch.onnx.export(
    model, dummy, 'model.onnx',
    input_names=['input'], output_names=['logits'],
    opset_version=17,
    dynamic_axes={'input': {0: 'batch'}, 'logits': {0: 'batch'}},
)`,
      },
      {
        type: "quiz",
        questions: [
          q("de1", "跨框架部署常用中间格式？", ["CSV", "ONNX", "Markdown", "JSON only"], 1, "开放神经网络交换。"),
        ],
      },
    ],
  },
  {
    slug: "feature-viz",
    title: "特征可视化",
    summary: "特征图、第一层核、Grad-CAM。",
    level: "进阶",
    track: "工程化",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "三种常用手段",
        body: `1) 中间特征图：看通道激活是否塌缩/噪声
2) 第一层卷积核：常呈彩色边缘/方向选择
3) Grad-CAM：对目标类反传，加权特征图，看「模型在看哪」

可解释性不能替代指标，但极利于发现捷径学习（看背景不看物体）。`,
      },
      { type: "demo", kind: "feature-map", title: "动手：多通道特征图示意" },
      {
        type: "quiz",
        questions: [
          q("fv1", "Grad-CAM 主要用于？", ["加速训练", "定位类别相关区域", "自动标注全流程", "替换 BN"], 1, "可解释性。"),
        ],
      },
    ],
  },
  {
    slug: "interview",
    title: "CNN 面试串讲",
    summary: "高频题 + 标准答题结构。",
    level: "实战",
    track: "面试",
    minutes: 16,
    blocks: [
      {
        type: "text",
        title: "答题结构",
        body: `定义 → 公式/复杂度 → 优缺点 → 和相关概念对比 → 项目里怎么用。
别只甩名词。`,
      },
      {
        type: "text",
        title: "必答清单（带要点）",
        body: `1. 卷积 vs 全连接：局部连接、权重共享、参数量
2. 输出尺寸：floor((in+2p-k)/s)+1
3. 参数量：Cout×(Cin×k×k+1)
4. 感受野：堆叠 3×3、stride 影响
5. 池化 vs stride 卷积
6. ResNet 为何能深：残差、梯度、退化问题
7. BN 训练/推理差异
8. 过拟合对策优先级
9. 迁移学习步骤
10. 1×1 卷积：升降维、混通道
11. NCHW vs NHWC
12. Depthwise separable 复杂度`,
      },
      {
        type: "text",
        title: "现场手算题模板",
        body: `Q: 输入 224×224×3，Conv 7×7 s=2 p=3，Cout=64，输出？
A: out = floor((224+6-7)/2)+1 = 112，形状 112×112×64
参数 = 64×(3×49+1)=9472`,
      },
      { type: "demo", kind: "challenge", title: "挑战：快速计算输出尺寸" },
      {
        type: "tip",
        body: `项目深挖比背题重要：数据量、指标、增强、失败 case、如何调参，各准备 90 秒故事。`,
      },
      {
        type: "quiz",
        questions: [
          q("iv1", "1×1 卷积的作用？", ["只能模糊", "通道降维/升维与跨通道混合", "必须配合池化", "不能有 bias"], 1, "pointwise。"),
          q("iv2", "推理时 BN 使用？", ["当前 batch 统计", "运行均值/方差", "随机统计", "关掉缩放"], 1, "running stats。"),
          q("iv3", "in=32,k=3,p=1,s=2 的 out？", ["16", "15", "32", "17"], 0, "floor((32+2-3)/2)+1=16。"),
        ],
      },
    ],
  },
  {
    slug: "cs231n-map",
    title: "CS231n 对照地图",
    summary: "公开课章节与本站课程映射。",
    level: "入门",
    track: "资料对齐",
    format: "reference",
    minutes: 8,
    official: "https://cs231n.github.io/",
    blocks: [
      {
        type: "text",
        title: "推荐路径",
        body: `1. CS231n: Convolutional Neural Networks
2. Training Neural Networks（激活、BN、正则、优化）
3. Transfer Learning / Detection 章节（按需）

本站「基础 → 结构 → 经典网络 → 训练 → 工程化」对齐同一主线；用 Demo 补「手算与形状」肌肉记忆。`,
      },
      {
        type: "text",
        title: "练习建议",
        body: `· 每周：手算 10 道尺寸/参数量
· 实现：CIFAR-10 上训练 SmallCNN 到 >70%
· 阅读：ResNet 论文 §3（残差定义）`,
      },
      {
        type: "quiz",
        questions: [
          q("cs1", "CS231n 主要讲？", ["编译原理", "计算机视觉与深度学习", "操作系统", "数据库"], 1, "视觉经典公开课。"),
        ],
      },
    ],
  },
  {
    slug: "conv-math",
    title: "卷积尺寸速算卡",
    summary: "公式墙 + 参数量 + 深度可分离。",
    level: "进阶",
    track: "资料对齐",
    format: "reference",
    minutes: 8,
    blocks: [
      {
        type: "text",
        title: "公式墙",
        body: `空间：out = ⌊(in + 2p − k)/s⌋ + 1
参数（标准 Conv2d 含 bias）：Cout × (Cin × k × k + 1)
无 bias：Cout × Cin × k × k
Depthwise 3×3 + Pointwise：Cin×k×k + Cin×Cout
感受野（连续 3×3 s=1）：RF = 1 + 2×L
两层 3×3 RF=5，三层=7`,
      },
      {
        type: "text",
        title: "速算练习",
        body: `① in=224,k=7,p=3,s=2 → 112
② in=56,k=3,p=1,s=2 → 28
③ Conv(128,256,3) bias 参数 → 256×(128*9+1)=295168
④ 2×2 s=2 MaxPool：空间减半，通道不变`,
      },
      { type: "demo", kind: "challenge", title: "再练：尺寸速算" },
      {
        type: "quiz",
        questions: [
          q("cm1", "in=8,k=3,p=1,s=2 的 out？", ["3", "4", "5", "8"], 1, "floor((8+2-3)/2)+1=4。"),
          q("cm2", "Conv2d(64,128,1) 无 bias 参数量？", ["8192", "64", "128", "3"], 0, "128*64*1*1=8192。"),
        ],
      },
    ],
  },
  {
    slug: "backprop-conv",
    title: "卷积与反向传播直觉",
    summary: "梯度如何流回核与输入。",
    level: "进阶",
    track: "结构",
    minutes: 14,
    blocks: [
      {
        type: "text",
        title: "前向是相关，反向也是相关",
        body: `记前向：输出 Y 的每个位置由输入 patch 与核 K 点积得到。

损失 L 对 Y 有上游梯度 ∂L/∂Y。则：
· ∂L/∂K ：把「输入 patch」与对应位置的上游梯度做相关——哪个输入模式经常和「需要增大/减小的输出」一起出现，核就往哪调
· ∂L/∂X ：用「翻转的核」与上游梯度卷积（实现里同样常写成互相关 + 合适 padding）

不必先背全套四维索引，先建立：核的更新 ∝ 输入模式 × 误差信号。`,
      },
      {
        type: "text",
        title: "和全连接的对比",
        body: `全连接：每个权重只看一对 (输入单元, 输出单元)。
卷积：同一权重在所有空间位置共享，所以梯度是「所有位置贡献之和」。这既是参数高效的原因，也意味着一个核要同时满足全图——需要增强与足够数据。`,
      },
      {
        type: "text",
        title: "实践含义",
        body: `· 学习率对第一层和深层可分层设置
· 梯度裁剪防止爆炸
· 可视化 grad 可发现死层（grad≈0）或爆炸
· 混合精度下注意 loss scaling`,
      },
      {
        type: "code",
        title: "用 autograd 感受核梯度",
        lang: "python",
        code: `import torch
import torch.nn.functional as F
x = torch.randn(1, 1, 5, 5, requires_grad=False)
w = torch.randn(1, 1, 3, 3, requires_grad=True)
y = F.conv2d(x, w)
loss = y.sum()
loss.backward()
print(w.grad.shape)  # (1,1,3,3)
print(w.grad)        # 每个核权重的梯度 = 各位置贡献之和`,
      },
      {
        type: "tip",
        body: `若某层 weight.grad 长期为 None：要么 requires_grad=False，要么没连进 loss 计算图。`,
      },
      {
        type: "quiz",
        questions: [
          q("bp1", "卷积核梯度来自？", ["随机数", "各空间位置上「输入patch × 上游梯度」的累积", "只有 bias", "只有池化"], 1, "共享权重故位置求和。"),
          q("bp2", "共享权重导致核梯度？", ["只等于一个位置", "等于所有位置贡献之和", "恒为 0", "与输入无关"], 1, "共享 → 梯度累加。"),
        ],
      },
    ],
  },
  {
    slug: "shape-drills",
    title: "形状推演实战",
    summary: "组网时逐层写下 (N,C,H,W)。",
    level: "实战",
    track: "训练",
    minutes: 12,
    blocks: [
      {
        type: "text",
        title: "方法",
        body: `拿一张纸或注释，从输入开始，每层只写一行 shape。任何 Linear/拼接/残差相加前必须对齐。

例：CIFAR 输入 (N,3,32,32)
Conv3 p1 → (N,32,32,32)
Pool2 → (N,32,16,16)
Conv3 p1 → (N,64,16,16)
Pool2 → (N,64,8,8)
GAP → (N,64)
Linear10 → (N,10)`,
      },
      {
        type: "text",
        title: "自动验网",
        body: `用假数据 torch.randn(2,3,32,32) 跑一遍 forward，assert 输出 shape。这比上线后才发现维度错误便宜 100 倍。`,
      },
      {
        type: "code",
        title: "用假数据自动验网",
        lang: "python",
        code: `import torch
# model = SmallCNN(10)
# x = torch.randn(2, 3, 32, 32)
# y = model(x)
# assert y.shape == (2, 10), y.shape
print('forward shape OK')`,
      },
      { type: "demo", kind: "architecture", title: "动手：改通道与池化看形状" },
      { type: "demo", kind: "challenge", title: "尺寸公式闯关" },
      {
        type: "quiz",
        questions: [
          q("sd1", "残差相加要求？", ["形状可不同随便加", "空间与通道对齐（或投影）", "只能在 CPU", "必须 1×1 输入"], 1, "broadcast 规则要小心。"),
        ],
      },
    ],
  },
  {
    slug: "cifar-recipe",
    title: "CIFAR-10 实战配方",
    summary: "从 70% 到 90%+ 的可复现清单。",
    level: "实战",
    track: "工程化",
    minutes: 14,
    blocks: [
      {
        type: "text",
        title: "目标阶梯",
        body: `· 2 层 CNN + 无增强：~60-70%
· +BN + 更深 + 增强：~80-85%
· ResNet-18 风格 + 强增强 + 余弦 lr：~90%+ 可期
（数字随实现浮动，关注相对改进）`,
      },
      {
        type: "text",
        title: "推荐基线",
        body: `· 模型：3～4 stage 的 Conv-BN-ReLU，通道 64-128-256，GAP 分类头；或直接 ResNet-18
· 优化：SGD momentum=0.9 lr=0.1 weight_decay=5e-4，Cosine 200 epoch；或 AdamW 3e-4
· 增强：RandomCrop 32 padding=4 + HorizontalFlip；可加 Cutout
· 训练：batch 128，label_smoothing=0.1
· 记录：每次只改一个变量，写 val acc`,
      },
      {
        type: "code",
        title: "增强 + SGD 示例",
        lang: "python",
        code: `from torchvision import transforms as T
import torch
train_tf = T.Compose([
    T.RandomCrop(32, padding=4),
    T.RandomHorizontalFlip(),
    T.ToTensor(),
    T.Normalize((0.4914,0.4822,0.4465),(0.2470,0.2435,0.2616)),
])
opt = torch.optim.SGD(model.parameters(), lr=0.1, momentum=0.9, weight_decay=5e-4)
sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=200)`,
      },
      {
        type: "tip",
        body: `上分顺序：先修 bug → 增强 → 训练更久/调 lr → 换更好骨干 → 集成。别一上来改花活。`,
      },
      {
        type: "quiz",
        questions: [
          q("cf1", "CIFAR 训练增强常用？", ["RandomCrop+Flip", "只 Normalize", "只用测试增强", "随机打乱标签"], 0, "经典基线。"),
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
