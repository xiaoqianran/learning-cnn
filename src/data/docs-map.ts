export type DocMapItem = {
  id: string;
  section: string;
  title: string;
  url: string;
  lessonSlug?: string;
  note?: string;
};

/** 外部权威资料 ↔ 本站课程 */
export const DOCS_MAP: DocMapItem[] = [
  {
    id: "cs231n-conv",
    section: "CS231n",
    title: "Convolutional Networks",
    url: "https://cs231n.github.io/convolutional-networks/",
    lessonSlug: "convolution",
    note: "卷积 / 池化 / 结构全景",
  },
  {
    id: "cs231n-train",
    section: "CS231n",
    title: "Training Neural Networks",
    url: "https://cs231n.github.io/neural-networks-3/",
    lessonSlug: "train-loop",
    note: "优化、正则、BN",
  },
  {
    id: "cs231n-transfer",
    section: "CS231n",
    title: "Transfer Learning",
    url: "https://cs231n.github.io/transfer-learning/",
    lessonSlug: "transfer",
  },
  {
    id: "pt-cifar",
    section: "PyTorch",
    title: "CIFAR10 教程",
    url: "https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html",
    lessonSlug: "pytorch-cnn",
  },
  {
    id: "pt-conv",
    section: "PyTorch",
    title: "nn.Conv2d 文档",
    url: "https://pytorch.org/docs/stable/generated/torch.nn.Conv2d.html",
    lessonSlug: "multi-channel",
  },
  {
    id: "pt-models",
    section: "PyTorch",
    title: "torchvision.models",
    url: "https://pytorch.org/vision/stable/models.html",
    lessonSlug: "resnet",
  },
  {
    id: "resnet-paper",
    section: "论文",
    title: "ResNet (He et al.)",
    url: "https://arxiv.org/abs/1512.03385",
    lessonSlug: "resnet",
  },
  {
    id: "mobilenet",
    section: "论文",
    title: "MobileNets",
    url: "https://arxiv.org/abs/1704.04861",
    lessonSlug: "modern-cnn",
  },
  {
    id: "keras-cnn",
    section: "TensorFlow",
    title: "Keras CNN 示例",
    url: "https://www.tensorflow.org/tutorials/images/cnn",
    lessonSlug: "keras-cnn",
  },
  {
    id: "onnx",
    section: "部署",
    title: "ONNX",
    url: "https://onnx.ai/",
    lessonSlug: "deploy",
  },
];

export const DOC_SECTIONS = [...new Set(DOCS_MAP.map((d) => d.section))];
