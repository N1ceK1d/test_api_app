<template>
  <v-container>
    <v-data-table
      :headers="headers"
      :items="tableData"
      :loading="isLoading"
      :page.sync="page"
      :items-per-page="limit"
    >
      <template v-slot:top>
        <v-row>
          <v-col cols="4">
            <v-text-field
              v-model="dateFrom"
              label="Date From"
              type="date"
              variant="outlined"
              @change="getData"
            ></v-text-field>
          </v-col>
          <v-col cols="4">
            <v-text-field
              v-model="dateTo"
              label="Date To"
              type="date"
              variant="outlined"
              @change="getData"
            ></v-text-field>
          </v-col>
        </v-row>
      </template>
    </v-data-table>

    <Bar v-if="chartData.labels.length" :data="chartData" :options="chartOptions" />
  </v-container>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { Bar } from 'vue-chartjs';
import { Chart, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js';
import api from '@/services/api';

Chart.register(BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

const headers = [
  { title: 'ID', key: 'sale_id' },
  { title: 'Дата', key: 'date' },
  { title: 'Последнее изменение', key: 'last_change_date' },
  { title: 'Финишная цена', key: 'finished_price' },
  { title: 'Цена', key: 'for_pay' },
  { title: 'Региони', key: 'region_name' },
  { title: 'Итоговая цена', key: 'total_price' },
  { title: 'Склад', key: 'warehouse_name' },
];

const isLoading = ref(false);
const dateFrom = ref('2025-08-01');
const dateTo = ref('2025-08-10');
const page = ref(1);
const limit = ref(100);
const tableData = ref([]);

const chartData = ref({
  labels: [],
  datasets: [{
    label: 'Продажи',
    data: [],
    backgroundColor: 'rgba(255, 99, 132, 0.5)',
    borderColor: 'rgba(255, 99, 132, 1)',
    borderWidth: 1
  }]
});

const chartOptions = ref({
  responsive: true,
  plugins: {
    title: {
      display: true,
      text: 'Продажи по складам',
    },
  },
});

const updateChartData = () => {
  if (!tableData.value.length) return;

  const salesByWarehouse = tableData.value.reduce((acc, item) => {
    acc[item.warehouse_name] = (acc[item.warehouse_name] || 0) + item.total_price;
    return acc;
  }, {});

  chartData.value = {
    labels: Object.keys(salesByWarehouse),
    datasets: [{
      ...chartData.value.datasets[0],
      data: Object.values(salesByWarehouse)
    }]
  };
};

async function getData() {
  try {
    isLoading.value = true;
    const { data } = await api.get('/sales', {
      params: {
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        page: page.value,
        limit: limit.value,
        key: 'E6kUTYrYwZq2tN4QEtyzsbEBk3ie'
      }
    });
    tableData.value = data.data;
    console.log(tableData)
  } catch (error) {
    console.error('Ошибка загрузки данных');
  } finally {
    isLoading.value = false;
  }
}

onMounted(getData);
watch(tableData, updateChartData);
</script>