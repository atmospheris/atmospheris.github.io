<script setup>
import { ref, computed } from 'vue'
import { getAllProperties, paToMbar } from 'atmospheris'

const sliderAltitude = ref(0)
const altUnit = ref('m')
const altType = ref('geopotential')

const altRange = computed(() => {
  return altUnit.value === 'm'
    ? { min: -2000, max: 80000, step: 100 }
    : { min: -6562, max: 262467, step: 328 }
})

const altitudeInMeters = computed(() => {
  return altUnit.value === 'ft' ? Math.round(sliderAltitude.value * 0.3048) : sliderAltitude.value
})

function setAltUnit(u) {
  const currentMeters = altUnit.value === 'ft' ? sliderAltitude.value * 0.3048 : sliderAltitude.value
  altUnit.value = u
  sliderAltitude.value = u === 'ft' ? Math.round(currentMeters / 0.3048) : Math.round(currentMeters)
}

const props = computed(() => {
  try {
    return getAllProperties({
      value: altitudeInMeters.value,
      unit: 'meters',
      type: altType.value,
      precision: 'normal'
    })
  } catch {
    return null
  }
})

const displayProps = computed(() => {
  if (!props.value) return []
  const p = props.value
  return [
    { label: 'Temperature', value: p.temperature.celsius.toFixed(1), unit: '°C' },
    { label: 'Pressure', value: paToMbar(p.pressure.pascal).toFixed(2), unit: 'mbar' },
    { label: 'Density', value: p.density.toFixed(4), unit: 'kg/m³' },
    { label: 'Speed of Sound', value: p.speedOfSound.toFixed(2), unit: 'm/s' },
    { label: 'Gravity', value: p.gravity.toFixed(4), unit: 'm/s²' },
    { label: 'Dynamic Viscosity', value: p.dynamicViscosity.toExponential(4), unit: 'Pa·s' },
    { label: 'Kinematic Viscosity', value: p.kinematicViscosity.toExponential(4), unit: 'm²/s' },
    { label: 'Pressure Scale Height', value: p.pressureScaleHeight.toFixed(1), unit: 'm' },
  ]
})

const altitudeLayer = computed(() => {
  const m = altitudeInMeters.value
  if (m < 0) return { name: 'Below Sea Level', color: '#64748b' }
  if (m < 11000) return { name: 'Troposphere', color: '#2c84bf' }
  if (m < 20000) return { name: 'Tropopause', color: '#38bdf8' }
  if (m < 32000) return { name: 'Stratosphere', color: '#7abae5' }
  if (m < 47000) return { name: 'Stratosphere (Upper)', color: '#818cf8' }
  if (m < 51000) return { name: 'Stratopause', color: '#a78bfa' }
  if (m < 71000) return { name: 'Mesosphere', color: '#6366f1' }
  return { name: 'Mesopause+', color: '#4f46e5' }
})
</script>

<template>
  <div class="inline-calc animate-on-scroll visible">
    <div class="inline-calc-header">
      <h3 class="inline-calc-title">Quick Calculator</h3>
      <span class="layer-badge" :style="{ '--layer-color': altitudeLayer.color }">{{ altitudeLayer.name }}</span>
    </div>
    <div class="inline-calc-input">
      <label for="home-alt-input">
        Altitude
        <span class="range-hint">({{ altType === 'geopotential' ? 'H' : 'h' }}, -2,000 to 80,000)</span>
      </label>
      <div class="inline-input-composite">
        <input id="home-alt-input" type="number" v-model.number="sliderAltitude" :min="altRange.min" :max="altRange.max" :step="altRange.step" aria-label="Altitude value" />
        <div class="inline-unit-seg" role="group" aria-label="Altitude reference">
          <button :class="{ active: altType === 'geopotential' }" @click="altType = 'geopotential'" aria-label="Geopotential altitude" :aria-pressed="altType === 'geopotential'">H</button>
          <button :class="{ active: altType === 'geometric' }" @click="altType = 'geometric'" aria-label="Geometric altitude" :aria-pressed="altType === 'geometric'">h</button>
        </div>
        <div class="inline-unit-seg" role="group" aria-label="Altitude unit">
          <button :class="{ active: altUnit === 'm' }" @click="setAltUnit('m')" aria-label="Meters" :aria-pressed="altUnit === 'm'">m</button>
          <button :class="{ active: altUnit === 'ft' }" @click="setAltUnit('ft')" aria-label="Feet" :aria-pressed="altUnit === 'ft'">ft</button>
        </div>
      </div>
      <input type="range" v-model.number="sliderAltitude" :min="altRange.min" :max="altRange.max" :step="altRange.step" aria-label="Altitude slider" />
    </div>
    <div class="props-grid" v-if="displayProps.length">
      <div class="prop-item" v-for="p in displayProps" :key="p.label">
        <span class="prop-label">{{ p.label }}</span>
        <span class="prop-value">{{ p.value }} <span class="prop-unit">{{ p.unit }}</span></span>
      </div>
    </div>
    <div class="inline-calc-cta">
      <a href="/calculator" class="btn btn-outline-dark">Open Full Calculator &rarr;</a>
    </div>
  </div>
</template>

<style scoped>
.inline-calc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.inline-input-composite {
  width: 240px;
}

.layer-badge {
  font-family: var(--font-display);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 0.2em 0.7em;
  border-radius: var(--radius-full);
  background: color-mix(in srgb, var(--layer-color) 12%, transparent);
  color: var(--layer-color);
  white-space: nowrap;
  transition: background 0.3s, color 0.3s;
}
</style>
