import axios from 'axios';
import { Transcript, GenerateEditResponse } from '../types/transcript';

const BASE_URL = 'http://localhost:5000/api';

export const uploadVideo = async (
  file: File,
  videoId: string = 'sample_001'
): Promise<{ filename: string; videoId: string }> => {
  const formData = new FormData();
  formData.append('video', file);
  formData.append('videoId', videoId); // ← send videoId to backend
  const res = await axios.post(`${BASE_URL}/upload-video`, formData);
  return res.data;
};

export const uploadTranscript = async (file: File): Promise<{ video_id: string }> => {
  const formData = new FormData();
  formData.append('transcript', file);
  const res = await axios.post(`${BASE_URL}/upload-transcript`, formData);
  return res.data;
};

export const fetchTranscript = async (videoId: string): Promise<Transcript> => {
  const res = await axios.get(`${BASE_URL}/transcript/${videoId}`);
  return res.data;
};

export const generateEdit = async (
  videoId: string,
  removedWordIds: string[]
): Promise<GenerateEditResponse> => {
  const res = await axios.post(`${BASE_URL}/generate-edit`, {
    video_id: videoId,
    removed_word_ids: removedWordIds
  });
  return res.data;
};