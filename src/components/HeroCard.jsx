import { Crown, Flame, Shield, Skull, Sparkles, Swords } from 'lucide-react'
import { getHeroStats, getHeroTitle } from '../utils/rpg'

export default function HeroCard({ tasks }) {
  const hero = getHeroStats(tasks)
  const title = getHeroTitle(hero.level)

  return (
    <section className="hero-card" aria-label="Карточка героя">
      <div className="hero-identity">
        <div className="hero-crest" aria-hidden="true">
          <Shield size={38} strokeWidth={1.5} />
          <Swords size={17} className="hero-crest-swords" />
        </div>
        <div className="hero-identity-text">
          <p className="hero-kicker">
            <Crown size={14} />
            Карточка героя
          </p>
          <p className="hero-level">
            <span>Уровень</span>
            <strong>{hero.level}</strong>
          </p>
          <p className="hero-title">{title}</p>
        </div>
      </div>

      <div className="hero-progress">
        <div className="hero-xp-head">
          <span className="hero-xp-label">
            <Sparkles size={14} />
            Текущий опыт
          </span>
          <span className="hero-xp-value">{hero.totalXp} XP</span>
        </div>

        <div
          className="xp-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={hero.percent}
          aria-label={`Опыт уровня: ${hero.xpIntoLevel} из ${hero.xpForLevel}`}
        >
          <span style={{ width: `${hero.percent}%` }} />
        </div>

        <div className="hero-xp-foot">
          <span>
            {hero.xpIntoLevel} / {hero.xpForLevel} XP до уровня {hero.level + 1}
          </span>
          <span>Осталось {hero.xpToNext} XP</span>
        </div>
      </div>

      <div className="hero-stats">
        <div className="hero-stat">
          <span className="hero-stat-icon">
            <Skull size={17} />
          </span>
          <strong>{hero.defeated}</strong>
          <span>Побеждено монстров</span>
        </div>
        <div className="hero-stat">
          <span className="hero-stat-icon">
            <Swords size={17} />
          </span>
          <strong>{hero.active}</strong>
          <span>В бою</span>
        </div>
        <div className="hero-stat is-danger">
          <span className="hero-stat-icon">
            <Flame size={17} />
          </span>
          <strong>{hero.overdue}</strong>
          <span>Атакуют</span>
        </div>
      </div>
    </section>
  )
}
