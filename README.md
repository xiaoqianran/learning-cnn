# CNN 实战学习

交互式中文 CNN 教程：课程 + 可视化 Demo + 测验 + 进度 + 卷积沙盒 + 尺寸工坊。

**在线访问（部署后）：** https://xiaoqianran.github.io/learning-cnn/  
**仓库：** https://github.com/xiaoqianran/learning-cnn

姊妹项目：[learning-transformer](https://github.com/xiaoqianran/learning-transformer)

---

## 这是什么

面向想**真正搞懂**卷积神经网络的同学——不只是「看起来有课」，而是能手算、能推 shape、能写训练循环、能排障。

内容以「读透一点 → 动手一点 → 测一点」组织：

- **32 节**主修 / 参考课（讲解 + 可运行代码 + 交互 Demo + 测验）
- **逐步计算**：卷积 Demo 展示 patch⊙kernel 与求和过程
- **尺寸闯关**：输出形状公式反复练
- **实战配方**：CIFAR 基线、迁移学习、常见坑清单
- **新增深度课**：卷积反向传播直觉、形状推演、CIFAR-10 配方
- 速查表 · 文档地图 · 学习中心 · 错题本 · 结业证明

技术栈：React + TanStack Start + Tailwind + Catppuccin 主题。纯前端，无需 GPU。

## 学习路径

| 路径 | 你真正练到什么 |
|------|----------------|
| 基础 | 手算卷积、张量布局、Pad/Stride 公式、池化、激活、多通道参数量 |
| 结构 | 感受野递推、BN 训练/推理差、正则优先级、反传直觉 |
| 经典网络 | LeNet → AlexNet → VGG → ResNet → MobileNet/EfficientNet/ConvNeXt |
| 训练 | 循环、损失优化、增强、迁移、指标陷阱、排障清单 |
| 工程化 | 完整 PyTorch CNN、Keras、ONNX、特征可视化、CIFAR 配方 |
| 面试 | 高频串讲 + 现场手算模板 |
| 资料对齐 | CS231n 对照、公式墙 |

## 本地运行

```bash
git clone https://github.com/xiaoqianran/learning-cnn.git
cd learning-cnn
npm install
npm run dev
```

GitHub Pages：

```bash
npm run build:pages
```

## License

MIT
