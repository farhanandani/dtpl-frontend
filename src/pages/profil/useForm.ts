import { useEffect } from "react";
import { Form } from "antd";
import { useMyTengkulakProfile, useUpdateMyTengkulakProfile } from "../../react-query/useTengkulak";

export interface ProfileFormValues {
  name: string;
  businessType: string;
  phone: string;
  postalCode: string;
  address: string;
  email?: string;
  operationalArea?: string;
}

export function useForm() {
  const profileQuery = useMyTengkulakProfile();
  const updateProfile = useUpdateMyTengkulakProfile();
  const [form] = Form.useForm<ProfileFormValues>();
  const profile = profileQuery.data;

  useEffect(() => {
    if (!profile) return;
    form.setFieldsValue({
      name: profile.name,
      businessType: profile.businessType,
      phone: profile.phone,
      postalCode: profile.postalCode,
      address: profile.address,
      email: profile.email ?? undefined,
      operationalArea: profile.operationalArea ?? undefined,
    });
  }, [form, profile]);

  const handleSubmit = (values: ProfileFormValues) =>
    // Area dikosongkan = dihapus.
    updateProfile.mutate({ ...values, email: values.email || undefined, operationalArea: values.operationalArea ?? "" });

  return {
    form,
    profile,
    isLoading: profileQuery.isLoading,
    handleSubmit,
    isSaving: updateProfile.isPending,
  };
}
