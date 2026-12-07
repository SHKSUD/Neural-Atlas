import type { ArtifactCanon } from '../types';

/**
 * Curated Artifact Canons for high-signal AI pioneers & labs, keyed by normalized @xHandle.
 * Every URL points to a verifiable arXiv paper, GitHub repository, or primary lecture/essay.
 */
export const CANON_BY_HANDLE: Record<string, ArtifactCanon> = {
  '@ilyasut': {
    seminalPaper: {
      title: 'Sequence to Sequence Learning with Neural Networks',
      url: 'https://arxiv.org/abs/1409.3215',
      year: 2014,
      takeaway: 'Established encoder-decoder neural sequence transduction, directly preceding modern LLMs.',
    },
    essentialTalk: {
      title: 'An Observation on Generalization (Simons Institute)',
      url: 'https://www.youtube.com/watch?v=AKMuA_TVz3A',
      year: 2023,
      format: 'Lecture',
      takeaway: 'Connects Kolmogorov complexity, next-token prediction, and compression to world modeling.',
    },
  },
  '@karpathy': {
    flagshipRepo: {
      title: 'nanoGPT & llm.c',
      url: 'https://github.com/karpathy/llm.c',
      year: 2024,
      repoSlug: 'karpathy/llm.c',
      stackTags: ['CUDA', 'C', 'Transformers'],
      takeaway: 'Train GPT-2 from scratch in ~1,000 lines of pure C/CUDA without framework abstraction.',
    },
    essentialTalk: {
      title: 'Deep Dive into LLMs like ChatGPT',
      url: 'https://www.youtube.com/watch?v=7xTGNNLPyMI',
      year: 2025,
      format: 'Lecture',
      takeaway: 'End-to-end mental model of tokenization, pretraining, SFT, and RL post-training.',
    },
  },
  '@NoamShazeer': {
    seminalPaper: {
      title: 'Outrageously Large Neural Networks: The Sparsely-Gated MoE Layer',
      url: 'https://arxiv.org/abs/1701.06538',
      year: 2017,
      takeaway: 'Introduced conditional Mixture-of-Experts routing powering modern frontier sparse LLMs.',
    },
    essentialTalk: {
      title: 'Fast Transformer Decoding: One Write-Head is All You Need (MQA)',
      url: 'https://arxiv.org/abs/1911.02150',
      year: 2019,
      format: 'Essay',
      takeaway: 'Slashed KV-cache memory bandwidth during autoregressive inference.',
    },
  },
  '@AshishVaswani': {
    seminalPaper: {
      title: 'Attention Is All You Need',
      url: 'https://arxiv.org/abs/1706.03762',
      year: 2017,
      takeaway: 'Replaced recurrence with parallel multi-head self-attention — the backbone of modern AI.',
    },
  },
  '@JeffDean': {
    seminalPaper: {
      title: 'MapReduce: Simplified Data Processing on Large Clusters',
      url: 'https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/',
      year: 2004,
      takeaway: 'Foundational distributed systems blueprint behind petabyte-scale ML training pipelines.',
    },
    flagshipRepo: {
      title: 'TensorFlow',
      url: 'https://github.com/tensorflow/tensorflow',
      year: 2015,
      repoSlug: 'tensorflow/tensorflow',
      stackTags: ['C++', 'Compilers', 'XLA'],
      takeaway: 'Pioneered graph-compiled deep learning execution across CPUs, GPUs, and TPUs.',
    },
  },
  '@ylecun': {
    seminalPaper: {
      title: 'A Path Towards Autonomous Machine Intelligence (JEPA)',
      url: 'https://openreview.net/pdf?id=BZ5a1r-kVsf',
      year: 2022,
      takeaway: 'Argues for Joint-Embedding Predictive Architectures over pixel/token generative models.',
    },
    flagshipRepo: {
      title: 'I-JEPA / V-JEPA (Meta FAIR)',
      url: 'https://github.com/facebookresearch/jepa',
      year: 2023,
      repoSlug: 'facebookresearch/jepa',
      stackTags: ['PyTorch', 'Self-Supervised', 'World Models'],
      takeaway: 'Reference implementation for self-supervised representation learning in latent space.',
    },
  },
  '@soumithchintala': {
    flagshipRepo: {
      title: 'PyTorch',
      url: 'https://github.com/pytorch/pytorch',
      year: 2016,
      repoSlug: 'pytorch/pytorch',
      stackTags: ['PyTorch', 'Autograd', 'CUDA'],
      takeaway: 'Eager-first automatic differentiation that became the universal AI research runtime.',
    },
    seminalPaper: {
      title: 'PyTorch 2: Faster Machine Learning Through Dynamic Python Bytecode Transformation',
      url: 'https://pytorch.org/assets/pytorch2-2.pdf',
      year: 2024,
      takeaway: 'Shows how TorchDynamo + TorchInductor compile eager Python into fused Triton kernels.',
    },
  },
  '@drfeifei': {
    seminalPaper: {
      title: 'ImageNet: A Large-Scale Hierarchical Image Database',
      url: 'https://ieeexplore.ieee.org/document/5206848',
      year: 2009,
      takeaway: 'Proved that dataset scale unlocks deep neural architectures in computer vision.',
    },
    essentialTalk: {
      title: 'With Spatial Intelligence, AI Will Understand the Real World (TED)',
      url: 'https://www.ted.com/talks/fei_fei_li_with_spatial_intelligence_ai_will_understand_the_real_world',
      year: 2024,
      format: 'Talk',
      takeaway: 'Frames 3D world modeling as the next leap beyond 2D pixels and text.',
    },
  },
  '@demishassabis': {
    seminalPaper: {
      title: 'Highly Accurate Protein Structure Prediction with AlphaFold',
      url: 'https://www.nature.com/articles/s41586-021-03819-2',
      year: 2021,
      takeaway: 'Demonstrated end-to-end geometric deep learning solving a 50-year scientific grand challenge.',
    },
    flagshipRepo: {
      title: 'AlphaFold 3',
      url: 'https://github.com/google-deepmind/alphafold3',
      year: 2024,
      repoSlug: 'google-deepmind/alphafold3',
      stackTags: ['JAX', 'Diffusion', 'BioAI'],
      takeaway: 'Diffusion-based biomolecular structure prediction across proteins, DNA, RNA, and ligands.',
    },
  },
  '@johnschulman2': {
    seminalPaper: {
      title: 'Proximal Policy Optimization Algorithms (PPO)',
      url: 'https://arxiv.org/abs/1707.06347',
      year: 2017,
      takeaway: 'Clipped surrogate RL objective that powers RLHF and modern policy-gradient post-training.',
    },
    essentialTalk: {
      title: 'Reinforcement Learning from Human Feedback: Progress and Challenges',
      url: 'https://www.youtube.com/watch?v=hhiLw5Q_UFg',
      year: 2023,
      format: 'Lecture',
      takeaway: 'Practical mechanics of reward hacking, KL penalties, and calibration in RLHF.',
    },
  },
  '@AlecRad': {
    seminalPaper: {
      title: 'Learning Transferable Visual Models From Natural Language Supervision (CLIP)',
      url: 'https://arxiv.org/abs/2103.00020',
      year: 2021,
      takeaway: 'Contrastive vision-language alignment powering modern multimodal encoders and diffusion.',
    },
    flagshipRepo: {
      title: 'OpenAI Whisper',
      url: 'https://github.com/openai/whisper',
      year: 2022,
      repoSlug: 'openai/whisper',
      stackTags: ['ASR', 'Audio', 'PyTorch'],
      takeaway: 'Weakly-supervised multilingual speech recognition trained on 680k hours of audio.',
    },
  },
  '@DarioAmodei': {
    seminalPaper: {
      title: 'Constitutional AI: Harmlessness from AI Feedback',
      url: 'https://arxiv.org/abs/2212.08073',
      year: 2022,
      takeaway: 'Introduced RLAIF: using explicit written principles for scalable critique and revision.',
    },
    essentialTalk: {
      title: 'Machines of Loving Grace',
      url: 'https://darioamodei.com/machines-of-loving-grace',
      year: 2024,
      format: 'Essay',
      takeaway: 'Concrete thesis on how compressed scientific progress reshapes biology, econ, and systems.',
    },
  },
  '@ch402': {
    seminalPaper: {
      title: 'Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet',
      url: 'https://transformer-circuits.pub/2024/scaling-monosemanticity/',
      year: 2024,
      takeaway: 'Used sparse autoencoders (SAEs) to map millions of interpretable concepts inside frontier LLMs.',
    },
    essentialTalk: {
      title: 'Transformer Circuits Thread',
      url: 'https://transformer-circuits.pub/',
      year: 2024,
      format: 'Essay',
      takeaway: 'Primary living textbook on induction heads, superposition, and circuit-level interpretability.',
    },
  },
  '@JaredKaplan': {
    seminalPaper: {
      title: 'Scaling Laws for Neural Language Models',
      url: 'https://arxiv.org/abs/2001.08361',
      year: 2020,
      takeaway: 'Quantified smooth power-law predictability of loss across compute, data, and parameters.',
    },
  },
  '@hwchase17': {
    flagshipRepo: {
      title: 'LangGraph',
      url: 'https://github.com/langchain-ai/langgraph',
      year: 2024,
      repoSlug: 'langchain-ai/langgraph',
      stackTags: ['Agents', 'State Graphs', 'Python', 'TypeScript'],
      takeaway: 'Stateful, cyclic agent orchestration with checkpointing, streaming, and human-in-the-loop.',
    },
  },
  '@ClementDelangue': {
    flagshipRepo: {
      title: 'Hugging Face Transformers',
      url: 'https://github.com/huggingface/transformers',
      year: 2019,
      repoSlug: 'huggingface/transformers',
      stackTags: ['Open Weights', 'PyTorch', 'Inference'],
      takeaway: 'Standardized open-weight model APIs across text, vision, audio, and multimodal tasks.',
    },
  },
  '@arthurmensch': {
    seminalPaper: {
      title: 'Mixtral of Experts',
      url: 'https://arxiv.org/abs/2401.04088',
      year: 2024,
      takeaway: 'Proved open-weight sparse MoE (8x7B) can match larger dense models at a fraction of FLOPs.',
    },
    flagshipRepo: {
      title: 'mistral-inference',
      url: 'https://github.com/mistralai/mistral-inference',
      year: 2024,
      repoSlug: 'mistralai/mistral-inference',
      stackTags: ['MoE', 'Open Weights', 'PyTorch'],
      takeaway: 'Minimal reference inference engine for Mistral & Pixtral checkpoints.',
    },
  },
  '@geoffreyhinton': {
    seminalPaper: {
      title: 'ImageNet Classification with Deep Convolutional Neural Networks (AlexNet)',
      url: 'https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html',
      year: 2012,
      takeaway: 'Ignited the GPU deep-learning era by crushing ImageNet error rates with ReLU + dropout.',
    },
  },
  '@YoshuaBengio': {
    seminalPaper: {
      title: 'Neural Machine Translation by Jointly Learning to Align and Translate',
      url: 'https://arxiv.org/abs/1409.0473',
      year: 2014,
      takeaway: 'Introduced soft attention over encoder states — the direct conceptual ancestor of Transformers.',
    },
  },
  '@AndrewYNg': {
    essentialTalk: {
      title: 'Agentic Design Patterns (Reflection, Tool Use, Planning, Multi-Agent)',
      url: 'https://www.deeplearning.ai/the-batch/how-agents-can-improve-llm-performance/',
      year: 2024,
      format: 'Essay',
      takeaway: 'Demonstrated how iterative agentic loops with smaller models outperform zero-shot frontier calls.',
    },
  },
  '@chelseabfinn': {
    seminalPaper: {
      title: 'π0: A Vision-Language-Action Flow Model for General Robot Control',
      url: 'https://www.physicalintelligence.company/download/pi0.pdf',
      year: 2024,
      takeaway: 'Combines pretrained VLMs with flow-matching action heads for dexterous multi-task robotics.',
    },
    flagshipRepo: {
      title: 'openpi (Physical Intelligence)',
      url: 'https://github.com/Physical-Intelligence/openpi',
      year: 2025,
      repoSlug: 'Physical-Intelligence/openpi',
      stackTags: ['Robotics', 'VLA', 'JAX'],
      takeaway: 'Open-weight checkpoints and fine-tuning scripts for generalist robotic policies.',
    },
  },
  '@percyliang': {
    seminalPaper: {
      title: 'Holistic Evaluation of Language Models (HELM)',
      url: 'https://arxiv.org/abs/2211.09110',
      year: 2022,
      takeaway: 'Multi-metric eval framework measuring accuracy, calibration, robustness, latency, and safety.',
    },
    flagshipRepo: {
      title: 'Stanford HELM',
      url: 'https://github.com/stanford-crfm/helm',
      year: 2022,
      repoSlug: 'stanford-crfm/helm',
      stackTags: ['Evals', 'Benchmarks', 'Python'],
      takeaway: 'Reproducible benchmark harness for comparing foundation models under uniform prompts.',
    },
  },
  '@Tim_Dettmers': {
    seminalPaper: {
      title: 'QLoRA: Efficient Finetuning of Quantized LLMs',
      url: 'https://arxiv.org/abs/2305.14314',
      year: 2023,
      takeaway: 'NF4 4-bit quantization + paged optimizers let builders fine-tune 65B models on one 48GB GPU.',
    },
    flagshipRepo: {
      title: 'bitsandbytes',
      url: 'https://github.com/bitsandbytes-foundation/bitsandbytes',
      year: 2022,
      repoSlug: 'bitsandbytes-foundation/bitsandbytes',
      stackTags: ['Quantization', 'CUDA', 'Fine-Tuning'],
      takeaway: 'Industry-standard 8-bit/4-bit CUDA kernels for memory-efficient training and inference.',
    },
  },
  '@tri_dao': {
    seminalPaper: {
      title: 'FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision',
      url: 'https://arxiv.org/abs/2407.08608',
      year: 2024,
      takeaway: 'IO-aware GPU tiling & FP8 warp specialization maximizing Hopper H100 FLOP utilization.',
    },
    flagshipRepo: {
      title: 'flash-attention',
      url: 'https://github.com/Dao-AILab/flash-attention',
      year: 2022,
      repoSlug: 'Dao-AILab/flash-attention',
      stackTags: ['CUDA', 'Attention', 'Kernels'],
      takeaway: 'Exact attention in O(N) memory — deployed across virtually every production LLM stack.',
    },
  },
  '@_albertgu': {
    seminalPaper: {
      title: 'Mamba: Linear-Time Sequence Modeling with Selective State Spaces',
      url: 'https://arxiv.org/abs/2312.00752',
      year: 2023,
      takeaway: 'Input-dependent SSMs achieve linear-time scaling and constant-memory streaming inference.',
    },
    flagshipRepo: {
      title: 'state-spaces/mamba',
      url: 'https://github.com/state-spaces/mamba',
      year: 2023,
      repoSlug: 'state-spaces/mamba',
      stackTags: ['SSM', 'Triton', 'Voice/Streaming'],
      takeaway: 'Core architecture behind ultra-low-latency streaming models like Cartesia Sonic.',
    },
  },
  '@RichardSSutton': {
    essentialTalk: {
      title: 'The Bitter Lesson',
      url: 'http://www.incompleteideas.net/IncIdeas/BitterLesson.html',
      year: 2019,
      format: 'Essay',
      takeaway: 'General methods that leverage search and learning always beat hand-engineered domain rules.',
    },
  },
  '@RobinRombach': {
    seminalPaper: {
      title: 'High-Resolution Image Synthesis with Latent Diffusion Models',
      url: 'https://arxiv.org/abs/2112.10752',
      year: 2022,
      takeaway: 'Moved diffusion into compressed VAE latent space, unlocking Stable Diffusion and FLUX.',
    },
    flagshipRepo: {
      title: 'black-forest-labs/flux',
      url: 'https://github.com/black-forest-labs/flux',
      year: 2024,
      repoSlug: 'black-forest-labs/flux',
      stackTags: ['Diffusion', 'DiT', 'Open Weights'],
      takeaway: 'Rectified-flow Multimodal Diffusion Transformer setting the open-weight image bar.',
    },
  },
  '@realGeorgeHotz': {
    flagshipRepo: {
      title: 'tinygrad',
      url: 'https://github.com/tinygrad/tinygrad',
      year: 2020,
      repoSlug: 'tinygrad/tinygrad',
      stackTags: ['Compilers', 'GPU', 'Python'],
      takeaway: 'Minimal tensor compiler proving a full DL stack can be built on ~25 core primitives.',
    },
  },
  '@_jasonwei': {
    seminalPaper: {
      title: 'Chain-of-Thought Prompting Elicits Reasoning in Large Language Models',
      url: 'https://arxiv.org/abs/2201.11903',
      year: 2022,
      takeaway: 'Demonstrated that intermediate scratchpad tokens unlock multi-step symbolic reasoning.',
    },
  },
  '@lilianweng': {
    essentialTalk: {
      title: 'LLM Powered Autonomous Agents (Lil\'Log)',
      url: 'https://lilianweng.github.io/posts/2023-06-23-agent/',
      year: 2023,
      format: 'Essay',
      takeaway: 'Canonical taxonomy of Planning, Memory, and Tool Use that shaped modern agent architectures.',
    },
  },
  '@simonw': {
    flagshipRepo: {
      title: 'llm (CLI & Python library)',
      url: 'https://github.com/simonw/llm',
      year: 2023,
      repoSlug: 'simonw/llm',
      stackTags: ['CLI', 'SQLite', 'Structured Outputs'],
      takeaway: 'Composable UNIX-philosophy CLI for piping files, schemas, and local/API models with SQLite logs.',
    },
    essentialTalk: {
      title: 'Building software on top of Large Language Models',
      url: 'https://simonwillison.net/tags/llms/',
      year: 2025,
      format: 'Essay',
      takeaway: 'Pragmatic engineering notes on prompt injection, evals, structured extraction, and tool calling.',
    },
  },
  '@rasbt': {
    flagshipRepo: {
      title: 'LLMs-from-scratch',
      url: 'https://github.com/rasbt/LLMs-from-scratch',
      year: 2024,
      repoSlug: 'rasbt/LLMs-from-scratch',
      stackTags: ['PyTorch', 'Transformers', 'Education'],
      takeaway: 'Step-by-step PyTorch implementation of tokenization, attention, pretraining, and DPO.',
    },
  },
  '@natolambert': {
    seminalPaper: {
      title: 'TÜLU 3: Pushing Frontiers in Open Language Model Post-Training',
      url: 'https://arxiv.org/abs/2411.15124',
      year: 2024,
      takeaway: 'Full open recipe combining SFT, DPO, and RL with Verifiable Rewards (RLVR).',
    },
    flagshipRepo: {
      title: 'allenai/open-instruct',
      url: 'https://github.com/allenai/open-instruct',
      year: 2024,
      repoSlug: 'allenai/open-instruct',
      stackTags: ['RLVR', 'DPO', 'Post-Training'],
      takeaway: 'Reproducible open-source post-training codebase for instruction and reasoning models.',
    },
  },
  '@rauchg': {
    flagshipRepo: {
      title: 'Vercel AI SDK',
      url: 'https://github.com/vercel/ai',
      year: 2023,
      repoSlug: 'vercel/ai',
      stackTags: ['TypeScript', 'Streaming UI', 'Tool Calling'],
      takeaway: 'Unified TypeScript toolkit for streaming text, structured objects, and generative UI.',
    },
  },
};
