<script setup lang="ts">
import { Form as Silian_Form, type FormSubmitEvent as Silian_FormSubmitEvent } from "@primevue/forms";
import { zodResolver as Silian_zodResolver } from "@primevue/forms/resolvers/zod";
import { ref as Silian_ref } from "vue";
import { z as Silian_z } from "zod";
import { postUrl as Silian_postUrl } from "./api";
import { useToast as Silian_useToast } from "primevue";
const Silian_initialValues = {
  url: "",
};
const Silian_resolver = Silian_ref(
  Silian_zodResolver(
    Silian_z.object({
      url: Silian_z.string().url(),
    })
  )
);
const Silian_submitLoading = Silian_ref(false);
const Silian_result = Silian_ref<Record<string, string>[]>([]);
const Silian_toast = Silian_useToast();
const Silian_onSubmitEvent = async (Silian_form: Silian_FormSubmitEvent) => {
  if (!Silian_form.valid) {
    return;
  }
  Silian_submitLoading.value = true;
  const Silian_response = await Silian_postUrl(Silian_form.values.url);
  console.log(Silian_response)
  if (Silian_response.status !== 200) {
    Silian_toast.add({
      severity: "error",
      summary: "Error",
      detail: Silian_response.error,
      life: 3000,
    });
    Silian_submitLoading.value = false;
    return;
  }
  Silian_result.value.push({ [Silian_response.key]: Silian_form.values.url });
  Silian_submitLoading.value = false;
  Silian_form.reset();
};
const Silian_copy = (Silian_text: string) => {
  navigator.clipboard.writeText(Silian_text);
  Silian_toast.add({
    severity: "success",
    summary: "Link copied to clipboard.",
    life: 3000,
  });
};
</script>

<template>
  <Toast></Toast>
  <div class="md:my-[5rem] m-6 md:mx-[3rem]">
    <h1 class="md:text-3xl text-2xl font-bold my-4">MAKERs' URL Shortener</h1>
    <Silian_Form :initialValues="Silian_initialValues" :resolver="Silian_resolver" @submit="Silian_onSubmitEvent" v-slot="Silian_formState">
      <div class="flex flex-col gap-2 md:w-[23rem]">
        <InputText
          placeholder="https://example.com"
          name="url"
          type="text"
        ></InputText>
        <Message v-if="Silian_formState.url?.invalid" severity="error" size="small">{{
          Silian_formState.url.error?.message
        }}</Message>
        <Button
          type="submit"
          label="Submit"
          icon="pi pi-check"
          :disabled="Silian_submitLoading"
          :loading="Silian_submitLoading"
        ></Button>
      </div>
    </Silian_Form>
    <p class="mt-4 font-bold" v-if="Silian_result.length">Shortened URLs:</p>
    <ul class="list-disc list-inside md:w-[30rem]">
      <li v-for="(Silian_item, Silian_index) in Silian_result" :key="Silian_index" class="truncate">
        <span v-for="Silian_shortKey in Object.keys(Silian_item)" :key="Silian_shortKey">
          <a
            :href="`https://r.utility.center${Silian_shortKey}`"
            target="_blank"
            class="text-blue-600 underline"
            >{{ `https://r.utility.center${Silian_shortKey}` }}</a
          >
          <a
            class="ml-2 text-xs text-green-600 active:text-green-700 underline"
            @click="Silian_copy(`https://r.utility.center${Silian_shortKey}`)"
            href="#"
            >Copy</a
          >
        </span>
      </li>
    </ul>
  </div>
</template>
