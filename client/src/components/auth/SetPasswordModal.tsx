import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { reportApiError } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { showToast } from '../../store/toastStore';
import { setPasswordSchema, type SetPasswordForm } from '../../utils/validation';
import { Button, Input, Modal, Text } from '../ui';

/**
 * Optional "Set a password" form for Google-only accounts, opened from Profile (authStore's
 * openPasswordSetup). It used to pop up right after Google sign-in, which made the login look
 * unfinished — it is never shown unasked now. Mounted once in app/_layout.tsx, driven by
 * authStore's `needsPasswordSetup`.
 */
export function SetPasswordModal() {
  const needsPasswordSetup = useAuthStore((s) => s.needsPasswordSetup);
  const setPassword = useAuthStore((s) => s.setPassword);
  const skipPasswordSetup = useAuthStore((s) => s.skipPasswordSetup);
  const [isSaving, setIsSaving] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SetPasswordForm>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const handleSkip = async () => {
    await skipPasswordSetup();
    reset();
  };

  const onSubmit = async (data: SetPasswordForm) => {
    setIsSaving(true);
    try {
      await setPassword(data.password);
      reset();
      showToast('Password set!');
    } catch (err) {
      reportApiError(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      visible={needsPasswordSetup}
      onClose={handleSkip}
      title="Set a password"
      icon="Lock"
      size="sm"
      footer={
        <View className="gap-3">
          <Button title="Set Password" variant="primary" size="lg" fullWidth loading={isSaving} onPress={handleSubmit(onSubmit)} />
          <Pressable onPress={handleSkip} hitSlop={8} className="items-center">
            <Text variant="caption" color="muted" className="normal-case tracking-normal">
              Not now
            </Text>
          </Pressable>
        </View>
      }
    >
      <View className="gap-5">
        <Text variant="body" color="secondary">
          Optional — lets you also sign in with your email and password. Google sign-in keeps working.
        </Text>

        <View className="gap-4">
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <Input
                label="Password"
                placeholder="At least 8 characters"
                icon="Lock"
                secureTextEntry
                returnKeyType="next"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field }) => (
              <Input
                label="Confirm Password"
                placeholder="Re-enter your password"
                icon="Lock"
                secureTextEntry
                returnKeyType="done"
                onSubmitEditing={handleSubmit(onSubmit)}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />
        </View>
      </View>
    </Modal>
  );
}
