/**
 * Python & RL Code Engine Templates
 */

export interface CodeTemplate {
  id: string;
  title: string;
  library: 'Axelrod' | 'Nashpy' | 'Gymnasium / PettingZoo' | 'Ray RLLib';
  description: string;
  code: (matrix: { T: number; R: number; P: number; S: number }, rounds: number) => string;
}

export const CODE_TEMPLATES: CodeTemplate[] = [
  {
    id: 'axelrod_tournament',
    title: 'Axelrod 策略锦标赛模拟',
    library: 'Axelrod',
    description: '使用 Python axelrod 库构建标准阿克塞尔罗德策略重复博弈锦标赛，计算胜率与收益。',
    code: (matrix, rounds) => `# 安装依赖: pip install axelrod
import axelrod as axl
import pandas as pd

# 1. 自定义收益矩阵 (T=${matrix.T}, R=${matrix.R}, P=${matrix.P}, S=${matrix.S})
game = axl.Game(r=${matrix.R}, s=${matrix.S}, t=${matrix.T}, p=${matrix.P})

# 2. 选择经典策略参赛
players = [
    axl.TitForTat(),          # 针锋相对 (TFT)
    axl.GrimTrigger(),        # 冷酷触发 (Grim)
    axl.WinStayLoseShift(),   # 巴甫洛夫 (Pavlov)
    axl.TitForTwoTats(),      # 宽容TFT (TFT2)
    axl.Defector(),           # 总是背叛 (ALLD)
    axl.Cooperator(),         # 总是合作 (ALLC)
    axl.Random()              # 随机策略
]

# 3. 创建锦标赛并执行对局
tournament = axl.Tournament(players, turns=${rounds}, repetitions=5, game=game)
results = tournament.play()

# 4. 打印排名与得分
print("=== 阿克塞尔罗德重复博弈锦标赛结果 ===")
print("排名:", results.ranked_names)
print("\\n平均单轮收益矩阵:")
for name, score in zip(results.ranked_names, results.normalised_scores):
    print(f"策略: {name:<20} | 归一化平均得分: {sum(score)/len(score):.3f}")

# 导出简易图表
plot = axl.Plot(results)
# plot.save("axelrod_results.png")
`,
  },

  {
    id: 'nashpy_matrix_solver',
    title: 'Nashpy 收益矩阵纳什均衡求解',
    library: 'Nashpy',
    description: '通过 Nashpy 分析单次及重复囚徒困境收益矩阵的纯策略与混合策略纳什均衡。',
    code: (matrix) => `# 安装依赖: pip install nashpy numpy
import nashpy as nash
import numpy as np

# 1. 构建玩家 1 与 2 的收益矩阵
# A: 玩家1收益 (行: 0=C, 1=D)
# B: 玩家2收益 (列: 0=C, 1=D)
A = np.array([
    [${matrix.R}, ${matrix.S}],  # P1: C vs (P2: C, D)
    [${matrix.T}, ${matrix.P}]   # P1: D vs (P2: C, D)
])

B = np.array([
    [${matrix.R}, ${matrix.T}],  # P2: C vs (P1: C, D)
    [${matrix.S}, ${matrix.P}]   # P2: D vs (P1: C, D)
])

# 2. 创建博弈模型
pd_game = nash.Game(A, B)
print("=== 囚徒困境博弈矩阵 ===")
print(pd_game)

# 3. 求解纳什均衡 (Support Enumeration)
equilibria = list(pd_game.support_enumeration())
print("\\n=== 纯策略/混合策略纳什均衡求解 ===")
for eq in equilibria:
    p1_strategy, p2_strategy = eq
    payoff_p1 = np.dot(p1_strategy, np.dot(A, p2_strategy))
    payoff_p2 = np.dot(p1_strategy, np.dot(B, p2_strategy))
    print(f"P1 策略 (C, D): {p1_strategy}")
    print(f"P2 策略 (C, D): {p2_strategy}")
    print(f"期望收益 (P1, P2): ({payoff_p1}, {payoff_p2})\\n")
`,
  },

  {
    id: 'gymnasium_marl_qlearning',
    title: 'Gymnasium / PettingZoo MARL 自主学习',
    library: 'Gymnasium / PettingZoo',
    description: '构建符合 PettingZoo/Gymnasium 接口的重复囚徒困境环境，训练 Q-Learning 智能体自主演化合作。',
    code: (matrix, rounds) => `# 安装依赖: pip install gymnasium numpy
import numpy as np

class RepeatedIteratedPrisonersDilemmaEnv:
    """标准 2 智能体重复囚徒困境强化学习环境"""
    def __init__(self, max_rounds=${rounds}):
        self.max_rounds = max_rounds
        self.current_round = 0
        self.payoffs = {
            ('C', 'C'): (${matrix.R}, ${matrix.R}),
            ('C', 'D'): (${matrix.S}, ${matrix.T}),
            ('D', 'C'): (${matrix.T}, ${matrix.S}),
            ('D', 'D'): (${matrix.P}, ${matrix.P})
        }
        self.state_map = {'START': 0, 'CC': 1, 'CD': 2, 'DC': 3, 'DD': 4}
        
    def reset(self):
        self.current_round = 0
        return 'START', 'START'

    def step(self, action1, action2):
        self.current_round += 1
        a1_str = 'C' if action1 == 0 else 'D'
        a2_str = 'C' if action2 == 0 else 'D'
        
        r1, r2 = self.payoffs[(a1_str, a2_str)]
        done = self.current_round >= self.max_rounds
        
        next_state1 = f"{a1_str}{a2_str}"
        next_state2 = f"{a2_str}{a1_str}"
        return (next_state1, next_state2), (r1, r2), done

# Q-Learning 训练例程
def train_marl_agents(episodes=1000, alpha=0.1, gamma=0.9, epsilon=0.2):
    env = RepeatedIteratedPrisonersDilemmaEnv()
    num_states = 5
    num_actions = 2 # 0: C, 1: D
    
    Q1 = np.zeros((num_states, num_actions))
    Q2 = np.zeros((num_states, num_actions))
    
    for ep in range(episodes):
        s1, s2 = env.reset()
        done = False
        
        while not done:
            st1_idx = env.state_map[s1]
            st2_idx = env.state_map[s2]
            
            # 策略选择 (e-greedy)
            a1 = np.random.choice([0, 1]) if np.random.rand() < epsilon else np.argmax(Q1[st1_idx])
            a2 = np.random.choice([0, 1]) if np.random.rand() < epsilon else np.argmax(Q2[st2_idx])
            
            (next_s1, next_s2), (r1, r2), done = env.step(a1, a2)
            
            ns1_idx = env.state_map[next_s1]
            ns2_idx = env.state_map[next_s2]
            
            # Q 表更新
            Q1[st1_idx, a1] += alpha * (r1 + gamma * np.max(Q1[ns1_idx]) - Q1[st1_idx, a1])
            Q2[st2_idx, a2] += alpha * (r2 + gamma * np.max(Q2[ns2_idx]) - Q2[st2_idx, a2])
            
            s1, s2 = next_s1, next_s2
            
    print("=== 训练结束，智能体 1 Q值表 ===")
    print("状态顺序 [START, CC, CD, DC, DD]:")
    print("动作 0 (C) Q值:", Q1[:, 0])
    print("动作 1 (D) Q值:", Q1[:, 1])

train_marl_agents()
`,
  },

  {
    id: 'ray_rllib_ppo',
    title: 'Ray RLLib 多智能体 PPO 算法框架配置',
    library: 'Ray RLLib',
    description: '使用工业级分布式强化学习框架 Ray RLLib 配置 PPO 算法进行多智能体自我对弈 (Self-Play)。',
    code: (matrix) => `# 安装依赖: pip install "ray[rllib]" torch
import ray
from ray.rllib.algorithms.ppo import PPOConfig

# 1. 定义 Ray RLLib 多智能体独立 PPO 配置
config = (
    PPOConfig()
    .environment(env="repeated_prisoners_dilemma")
    .framework("torch")
    .multi_agent(
        policies={"policy_agent_1", "policy_agent_2"},
        policy_mapping_fn=lambda agent_id, episode, worker, **kwargs: (
            "policy_agent_1" if agent_id == "agent_0" else "policy_agent_2"
        ),
    )
    .training(
        gamma=0.95,
        lr=3e-4,
        clip_param=0.2,
        train_batch_size=4000,
    )
)

print("=== Ray RLLib 多智能体 PPO 配置已就绪 ===")
print("支持在集群或多核 CPU/GPU 上高效训练自我对弈智能体")
# algo = config.build()
# for _ in range(100):
#     result = algo.train()
#     print(f"Episode reward mean: {result['episode_reward_mean']}")
`,
  },
];
