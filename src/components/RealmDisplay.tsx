import { getStageName, getRealmName, REALMS, LAYERS_PER_REALM, type Achievement } from '@/utils/cultivation'
import { useStore } from '@/store/useStore'
import { motion, AnimatePresence } from 'framer-motion'

const REALM_COLORS: Record<string, { text: string; glow: string; bg: string }> = {
  '练气': { text: 'text-zinc-300', glow: 'rgba(180,180,200,0.3)', bg: 'from-zinc-800/20 to-zinc-900/20' },
  '筑基': { text: 'text-cyan-300', glow: 'rgba(100,200,255,0.3)', bg: 'from-cyan-900/20 to-cyan-950/20' },
  '金丹': { text: 'text-amber-300', glow: 'rgba(240,192,64,0.4)', bg: 'from-amber-900/20 to-amber-950/20' },
  '元婴': { text: 'text-purple-300', glow: 'rgba(180,120,255,0.3)', bg: 'from-purple-900/20 to-purple-950/20' },
  '化神': { text: 'text-rose-300', glow: 'rgba(255,100,120,0.3)', bg: 'from-rose-900/20 to-rose-950/20' },
  '合体': { text: 'text-emerald-300', glow: 'rgba(80,220,140,0.3)', bg: 'from-emerald-900/20 to-emerald-950/20' },
  '大乘': { text: 'text-yellow-200', glow: 'rgba(255,240,120,0.4)', bg: 'from-yellow-900/20 to-yellow-950/20' },
  '渡劫': { text: 'text-red-300', glow: 'rgba(255,80,60,0.5)', bg: 'from-red-900/20 to-red-950/20' },
}

function AchievementBadge({ achievement, index }: { achievement: Achievement; index: number }) {
  return (
    <motion.div
      key={achievement.id}
      initial={{ opacity: 0, y: 10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.08 }}
      className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-950/30 px-3 py-1.5"
    >
      <span className="text-base leading-none">{achievement.icon}</span>
      <div className="flex flex-col leading-tight">
        <span className="text-xs font-medium text-amber-300">{achievement.name}</span>
        <span className="text-[10px] text-amber-200/50">{achievement.description}</span>
      </div>
    </motion.div>
  )
}

export default function RealmDisplay() {
  const { cultivator, achievements } = useStore()
  const { stageIndex } = cultivator
  const stageName = getStageName(stageIndex)
  const realmName = getRealmName(stageIndex)
  const colors = REALM_COLORS[realmName] || REALM_COLORS['练气']

  const realmIndex = Math.floor(stageIndex / LAYERS_PER_REALM)
  const layer = (stageIndex % LAYERS_PER_REALM) + 1
  const progress = (layer / LAYERS_PER_REALM) * 100

  const recentAchievements = [...achievements]
    .sort((a, b) => new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime())
    .slice(0, 3)

  return (
    <div className="space-y-3">
      <div className={`relative overflow-hidden rounded-xl border border-zinc-700/30 bg-gradient-to-b ${colors.bg} p-6`}>
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              `radial-gradient(circle at 30% 40%, ${colors.glow}, transparent 60%)`,
              `radial-gradient(circle at 70% 60%, ${colors.glow}, transparent 60%)`,
              `radial-gradient(circle at 30% 40%, ${colors.glow}, transparent 60%)`,
            ],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="relative z-10">
          <div className="mb-1 text-center text-xs tracking-widest text-zinc-500">
            {realmName}境
          </div>
          <motion.h1
            key={stageIndex}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mb-2 text-center font-display text-4xl ${colors.text}`}
            style={{
              textShadow: `0 0 20px ${colors.glow}`,
            }}
          >
            {stageName}
          </motion.h1>

          <div className="mt-4 flex items-center justify-center gap-1">
            {REALMS.map((realm, i) => (
              <div
                key={realm}
                className={`h-1.5 flex-1 max-w-[40px] rounded-full transition-all duration-500 ${
                  i < realmIndex
                    ? 'bg-amber-500/60'
                    : i === realmIndex
                      ? 'bg-amber-400'
                      : 'bg-zinc-700/50'
                }`}
              />
            ))}
          </div>

          <div className="mt-2 flex items-center justify-center gap-1">
            {[...Array(LAYERS_PER_REALM)].map((_, i) => (
              <div
                key={i}
                className={`h-1 w-1 rounded-full transition-all ${
                  i < layer ? 'bg-amber-400/80' : 'bg-zinc-700/50'
                }`}
              />
            ))}
          </div>

          <div className="mt-3 text-center text-xs text-zinc-500">
            境界进度 {Math.floor(progress)}%
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-700/30 bg-zinc-800/30 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">修炼成就</span>
          <span className="text-[10px] text-zinc-500">
            {achievements.length} / 5 已解锁
          </span>
        </div>
        <AnimatePresence mode="popLayout">
          {recentAchievements.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-3 text-center text-xs text-zinc-600"
            >
              连续修炼或突破境界即可解锁成就
            </motion.p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {recentAchievements.map((a, i) => (
                <AchievementBadge key={a.id} achievement={a} index={i} />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
