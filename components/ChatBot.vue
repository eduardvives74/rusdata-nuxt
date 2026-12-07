<!-- ChatFlow.vue -->
<template>
  <div class="chat-flow">
    <div class="chat-messages" ref="chatContainer">
      <div v-for="message in messages" :key="message.id" 
           :class="['message', message.sender]">
        <div class="message-content">
          {{ message.text }}
        </div>
      </div>
    </div>

    <div class="chat-input" v-if="showInput">
      <template v-if="currentQuestion.type === 'options'">
        <div class="options-container">
          <button v-for="option in currentQuestion.options" 
                  :key="option.id"
                  @click="handleOptionSelect(option)"
                  class="option-button">
            {{ option.text }}
          </button>
        </div>
      </template>
      <template v-else>
        <input v-model="userInput"
               :type="inputType"
               @keyup.enter="handleSubmit"
               :placeholder="inputPlaceholder"
               class="text-input">
        <button @click="handleSubmit" 
                class="submit-button"
                :disabled="!isInputValid">
          Send
        </button>
      </template>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch, nextTick } from 'vue'
import axios from 'axios'

export default {
  name: 'ChatFlow',
  setup() {
    const messages = ref([])
    const userInput = ref('')
    const currentStep = ref('name')
    const showInput = ref(true)
    const chatContainer = ref(null)
    const currentQuestion = ref({})

    const steps = {
      name: {
        question: 'Please enter your full name:',
        type: 'text',
        validation: (value) => value.length >= 2,
        placeholder: 'Enter your full name',
        next: 'phone'
      },
      phone: {
        question: 'Please enter your phone number:',
        type: 'tel',
        validation: (value) => /^\d{10}$/.test(value),
        placeholder: 'Enter 10-digit phone number',
        next: 'email'
      },
      email: {
        question: 'Please enter your email address:',
        type: 'email',
        validation: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        placeholder: 'Enter your email address',
        next: 'address'
      },
      address: {
        question: 'Please enter your address:',
        type: 'text',
        validation: (value) => value.length >= 5,
        placeholder: 'Enter your full address',
        next: 'dynamic'
      }
    }

    const userResponses = ref({})

    const addMessage = (text, sender = 'bot') => {
      messages.value.push({
        id: Date.now(),
        text,
        sender
      })
      nextTick(() => {
        scrollToBottom()
      })
    }

    const scrollToBottom = () => {
      if (chatContainer.value) {
        chatContainer.value.scrollTop = chatContainer.value.scrollHeight
      }
    }

    const handleSubmit = async () => {
      if (!userInput.value) return

      const step = steps[currentStep.value]
      if (!step.validation(userInput.value)) {
        addMessage('Please provide a valid input', 'error')
        return
      }

      // Save response
      userResponses.value[currentStep.value] = userInput.value
      addMessage(userInput.value, 'user')

      if (step.next === 'dynamic') {
        // Submit basic info and start dynamic questions
        try {
          const response = await axios.post('http://chatbot.test/api/submit-basic-info', userResponses.value)
          if (response.data.success) {
            userResponses.value.userId = response.data.userId
            await loadNextQuestion()
          }
        } catch (error) {
          addMessage('An error occurred. Please try again.', 'error')
        }
      } else {
        currentStep.value = step.next
        const nextStep = steps[step.next]
        addMessage(nextStep.question)
        currentQuestion.value = nextStep
      }

      userInput.value = ''
    }

    const loadNextQuestion = async () => {
      try {
        const response = await axios.get('http://chatbot.test/api/get-next-question', {
          params: { userId: userResponses.value.userId }
        })
        
        if (response.data.question) {
          currentQuestion.value = response.data.question
          addMessage(response.data.question.text)
        } else {
          showInput.value = false
          addMessage('Thank you for completing the chat!')
        }
      } catch (error) {
        addMessage('An error occurred loading the next question.', 'error')
      }
    }

    const handleOptionSelect = async (option) => {
      addMessage(option.text, 'user')
      
      try {
        await axios.post('http://chatbot.test/api/submit-response', {
          userId: userResponses.value.userId,
          questionId: currentQuestion.value.id,
          response: option.id
        })
        
        await loadNextQuestion()
      } catch (error) {
        addMessage('An error occurred. Please try again.', 'error')
      }
    }

    onMounted(() => {
      addMessage(steps.name.question)
      currentQuestion.value = steps.name
    })

    const inputType = computed(() => steps[currentStep.value]?.type || 'text')
    const inputPlaceholder = computed(() => steps[currentStep.value]?.placeholder || '')
    const isInputValid = computed(() => {
      if (!userInput.value) return false
      return steps[currentStep.value]?.validation(userInput.value) || false
    })

    return {
      messages,
      userInput,
      showInput,
      currentQuestion,
      chatContainer,
      handleSubmit,
      handleOptionSelect,
      inputType,
      inputPlaceholder,
      isInputValid
    }
  }
}
</script>

<style scoped>
.chat-flow {
  max-width: 600px;
  margin: 0 auto;
  height: 80vh;
  display: flex;
  flex-direction: column;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.message {
  margin: 10px 0;
  max-width: 80%;
}

.message.bot {
  margin-right: auto;
}

.message.user {
  margin-left: auto;
}

.message-content {
  padding: 12px 16px;
  border-radius: 12px;
  background-color: #f0f0f0;
}

.message.user .message-content {
  background-color: #007bff;
  color: white;
}

.message.error .message-content {
  background-color: #dc3545;
  color: white;
}

.chat-input {
  padding: 20px;
  border-top: 1px solid #eee;
}

.text-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin-bottom: 10px;
}

.submit-button {
  width: 100%;
  padding: 12px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.submit-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.options-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}

.option-button {
  padding: 12px;
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.option-button:hover {
  background-color: #007bff;
  color: white;
}
</style>