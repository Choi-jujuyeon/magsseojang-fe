<script setup>
import { ref } from "vue";
import axios from "axios";

const message = ref("");
const dbMessage = ref("");

const connectServer = async () => {
  try {
    const response = await axios.get("/api/test");
    message.value = response.data;
  } catch (error) {
    console.error(error);
    message.value = "서버 연결 실패 😭";
  }
};

const connectDb = async () => {
  try {
    const response = await axios.get("/api/test/db");
    dbMessage.value = JSON.stringify(response.data); // 객체라서 JSON으로 변환
  } catch (error) {
    console.error(error);
    dbMessage.value = "DB 연결 실패 😭";
  }
};
</script>

<template>
  <div>
    <h1>Vue ↔ Spring 연결 테스트</h1>

    <button @click="connectServer">백엔드 연결하기</button>
    <p>{{ message }}</p>

    <button @click="connectDb">DB 연결하기</button>
    <p>{{ dbMessage }}</p>
  </div>
</template>
