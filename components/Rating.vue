<template>
  <div class="star-rating" :style="{ '--star-size': size + 'px', '--star-color': color, '--star-background': backgroundColor }">
    <div class="star-container">
      <div class="stars-background">
        <span v-for="i in maxRating" :key="`empty-${i}`" class="star">
          <i class="fa fa-star" aria-hidden="true"></i>
        </span>
      </div>
      <div class="stars-filled" :style="{ width: ratingPercentage }">
        <span v-for="i in maxRating" :key="`filled-${i}`" class="star">
          <i class="fa fa-star" aria-hidden="true"></i>
        </span>
      </div>
    </div>
    <span v-if="showRatingValue" class="rating-value">{{ rating }} / {{ maxRating }}</span>
  </div>
</template>

<script setup>
const props = defineProps({
  rating: {
    type: Number,
    required: true,
    validator: (value) => value >= 0
  },
  maxRating: {
    type: Number,
    default: 5
  },
  size: {
    type: Number,
    default: 16
  },
  color: {
    type: String,
    default: '#ffc107' // Gold/yellow color
  },
  backgroundColor: {
    type: String,
    default: '#e4e4e4' // Light gray
  },
  showRatingValue: {
    type: Boolean,
    default: false
  },
  allowHalfStars: {
    type: Boolean,
    default: true
  }
});

// Calculate the percentage width for filled stars
const ratingPercentage = computed(() => {
  const normalizedRating = props.allowHalfStars 
    ? props.rating 
    : Math.round(props.rating);
  
  const percentage = (normalizedRating / props.maxRating) * 100;
  return `${Math.min(100, Math.max(0, percentage))}%`;
});
</script>

<style scoped>
.star-rating {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: var(--star-size, 24px);
  line-height: 1;
}

.star-container {
  position: relative;
  display: inline-block;
}

.stars-background, .stars-filled {
  display: flex;
}

.stars-filled {
  position: absolute;
  top: 0;
  left: 0;
  overflow: hidden;
  white-space: nowrap;
  color: var(--star-color, #ffc107);
}

.stars-background {
  color: var(--star-background, #e4e4e4);
}

.star {
  display: inline-block;
  margin-right: 2px;
}

.rating-value {
  font-size: calc(var(--star-size, 24px) * 0.75);
  font-weight: bold;
}
</style>