import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getExperiences } from './api';
export function useExperiences(page:number){
  return useQuery({queryKey:['experiences',page],queryFn:({signal})=>getExperiences(page,signal),staleTime:60000,gcTime:300000,retry:1,placeholderData:keepPreviousData});
}
