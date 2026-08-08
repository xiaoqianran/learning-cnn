/** Code shown next to interactive demos (for copy /对照). */
export const DEMO_SOURCES: Record<string, { title: string; lang: string; code: string }> = {
  convolution: {
    title: "2D 卷积核心",
    lang: "python",
    code: `Y[i,j] = sum(X[i:i+k, j:j+k] * K) + b`,
  },
  "padding-stride": {
    title: "输出尺寸",
    lang: "python",
    code: `out = (in + 2*p - k) // s + 1`,
  },
  pooling: {
    title: "MaxPool",
    lang: "python",
    code: `out[i,j] = max(window)`,
  },
  activation: {
    title: "ReLU",
    lang: "python",
    code: `y = max(0, x)`,
  },
  "multi-channel": {
    title: "多通道",
    lang: "python",
    code: `# weight: (Cout, Cin, k, k)\nout_c = sum_c(conv(in_c, k_c))`,
  },
  receptive: {
    title: "感受野",
    lang: "text",
    code: `RF_l = RF_{l-1} + (k-1) * jump\njump *= stride`,
  },
  filters: {
    title: "Sobel-x",
    lang: "python",
    code: `[[-1,0,1],[-2,0,2],[-1,0,1]]`,
  },
  architecture: {
    title: "形状追踪",
    lang: "python",
    code: `(N,3,32,32) -> Conv -> (N,32,32,32) -> Pool -> (N,32,16,16)`,
  },
  "feature-map": {
    title: "特征图",
    lang: "text",
    code: `feature[c] = activation map of filter c`,
  },
  "train-toy": {
    title: "SGD 一步",
    lang: "python",
    code: `w -= lr * dL/dw`,
  },
  transfer: {
    title: "冻结 backbone",
    lang: "python",
    code: `for p in backbone.parameters():\n    p.requires_grad = False`,
  },
  metrics: {
    title: "F1",
    lang: "python",
    code: `F1 = 2PR / (P+R)`,
  },
  challenge: {
    title: "尺寸公式",
    lang: "python",
    code: `out = floor((in+2p-k)/s)+1`,
  },
};
