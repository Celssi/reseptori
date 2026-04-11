'use client';

import {
  Box,
  Container,
  Flex,
  Heading,
  HStack,
  IconButton,
  Button,
  useDisclosure,
  VStack,
  Text,
  useBreakpointValue,
  Input,
  Image,
} from '@chakra-ui/react';
import {
  LogOut,
  Menu as MenuIcon,
  Download,
  Search,
  Plus,
  FileDown,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useColorModeValue } from '@/components/ui/color-mode';
import {
  DrawerRoot,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerCloseTrigger,
} from '@/components/ui/drawer';
import {
  MenuRoot,
  MenuTrigger,
  MenuContent,
  MenuItem,
} from '@/components/ui/menu';
import { Avatar } from '@/components/ui/avatar';
import { CategoryFilterSelect } from '@/components/CategoryFilterSelect';

interface AppHeaderProps {
  onAddRecipe?: () => void;
  onSearch?: (searchTerm: string) => void;
  searchTerm?: string;
  onCategoryFilter?: (category: string) => void;
  selectedCategory?: string;
  availableCategories?: string[];
  isInstallable?: boolean;
  onInstall?: () => void;
  showSearch?: boolean;
  onExportRecipes?: () => void;
}

export default function AppHeader({
  onAddRecipe,
  onSearch,
  searchTerm = '',
  onCategoryFilter,
  selectedCategory = '',
  availableCategories = [],
  isInstallable,
  onInstall,
  showSearch = true,
  onExportRecipes,
}: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const { open: isOpen, onOpen, onClose } = useDisclosure();
  const isMobile = useBreakpointValue({ base: true, md: false });
  const iconSize = useBreakpointValue({ base: 24, md: 20 });

  // Fallback categories if none are provided
  const defaultCategories = [
    'Alkuruoat',
    'Jälkiruuat',
    'Kastikkeet',
    'Keitot',
    'Leivonnaiset',
    'Leivät',
    'Lisukkeet',
    'Muut taikinat',
    'Naposteltavat',
    'Pataruuat',
    'Puurot',
    'Salaatit',
    'Smoothiet ja juomat',
    'Uuniruuat',
  ];

  const categoriesToShow =
    availableCategories.length > 0
      ? availableCategories.sort()
      : defaultCategories;

  const handleSignOut = async () => {
    try {
      await signOut();
      onClose();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <>
      <Box
        bg={bgColor}
        borderBottom="1px"
        borderColor={borderColor}
        position="sticky"
        top={0}
        zIndex={100}
      >
        <Container maxW="6xl">
          <Flex align="center" justify="space-between" py={{ base: 3, md: 4 }}>
            <HStack gap={3}>
              <Image
                src="/icons/icon-192x192.png"
                alt="Reseptori logo"
                boxSize={{ base: '32px', md: '40px' }}
                borderRadius="full"
              />
              <Heading size={{ base: 'md', md: 'lg' }} color="orange.500">
                Reseptori
              </Heading>
            </HStack>

            {!isMobile && showSearch && (
              <HStack gap={4} flex={1} maxW="2xl" mx={8}>
                <Box position="relative" flex={1}>
                  <Input
                    placeholder="Etsi reseptejä..."
                    value={searchTerm}
                    onChange={e => onSearch?.(e.target.value)}
                    pl={10}
                  />
                  <Box
                    position="absolute"
                    left={3}
                    top="50%"
                    transform="translateY(-50%)"
                    color="gray.400"
                  >
                    <Search size={16} />
                  </Box>
                </Box>
                <CategoryFilterSelect
                  value={selectedCategory}
                  onChange={v => onCategoryFilter?.(v)}
                  categories={categoriesToShow}
                />
              </HStack>
            )}

            {!isMobile && (
              <HStack gap={4}>
                <Button onClick={onAddRecipe} colorPalette="orange" size="sm">
                  <Plus size={16} />
                  Lisää Resepti
                </Button>

                <Button
                  onClick={onExportRecipes}
                  size="sm"
                  variant="outline"
                  colorPalette="gray"
                >
                  <FileDown size={16} />
                  Vie Reseptit
                </Button>

                {isInstallable && (
                  <Button
                    onClick={onInstall}
                    size="sm"
                    colorPalette="gray"
                    variant="outline"
                  >
                    <Download size={16} />
                    Asenna Sovellus
                  </Button>
                )}

                <MenuRoot>
                  <MenuTrigger asChild>
                    <IconButton variant="ghost" aria-label="User menu">
                      <Avatar
                        size="sm"
                        name={user?.displayName || ''}
                        src={user?.photoURL || ''}
                      />
                    </IconButton>
                  </MenuTrigger>
                  <MenuContent>
                    <MenuItem value="user-info" fontSize="sm">
                      {user?.displayName || user?.email}
                    </MenuItem>
                    <MenuItem
                      value="sign-out"
                      onClick={handleSignOut}
                      fontSize="sm"
                    >
                      <LogOut size={16} />
                      Kirjaudu Ulos
                    </MenuItem>
                  </MenuContent>
                </MenuRoot>
              </HStack>
            )}

            {isMobile && (
              <IconButton
                onClick={onOpen}
                variant="ghost"
                aria-label="Open menu"
                size={{ base: 'md', md: 'sm' }}
                minH={{ base: '40px', md: 'auto' }}
                minW={{ base: '40px', md: 'auto' }}
              >
                <MenuIcon size={iconSize} />
              </IconButton>
            )}
          </Flex>

          {isMobile && showSearch && (
            <VStack gap={3} pb={3}>
              <Box position="relative" w="full">
                <Input
                  placeholder="Etsi reseptejä..."
                  value={searchTerm}
                  onChange={e => onSearch?.(e.target.value)}
                  pl={10}
                />
                <Box
                  position="absolute"
                  left={3}
                  top="50%"
                  transform="translateY(-50%)"
                  color="gray.400"
                >
                  <Search size={16} />
                </Box>
              </Box>
              <CategoryFilterSelect
                w="full"
                minW="unset"
                value={selectedCategory}
                onChange={v => onCategoryFilter?.(v)}
                categories={categoriesToShow}
              />
            </VStack>
          )}
        </Container>
      </Box>

      <DrawerRoot
        open={isOpen}
        placement="end"
        onOpenChange={e => !e.open && onClose()}
      >
        <DrawerContent>
          <DrawerCloseTrigger />
          <DrawerHeader borderBottomWidth="1px">
            <VStack align="start" gap={2}>
              <Text fontSize="lg" fontWeight="bold">
                Valikko
              </Text>
              <HStack gap={3}>
                <Avatar
                  size="sm"
                  name={user?.displayName || ''}
                  src={user?.photoURL || ''}
                />
                <VStack align="start" gap={0}>
                  <Text fontSize="sm" fontWeight="medium">
                    {user?.displayName || 'Käyttäjä'}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {user?.email}
                  </Text>
                </VStack>
              </HStack>
            </VStack>
          </DrawerHeader>

          <DrawerBody pt={6}>
            <VStack align="start" gap={4} w="full">
              <Button
                onClick={() => {
                  onAddRecipe?.();
                  onClose();
                }}
                w="full"
                justifyContent="flex-start"
                size="md"
                colorPalette="orange"
              >
                <Plus size={16} />
                Lisää Uusi Resepti
              </Button>

              <Button
                onClick={() => {
                  onExportRecipes?.();
                  onClose();
                }}
                w="full"
                justifyContent="flex-start"
                size="md"
                variant="outline"
                colorPalette="gray"
              >
                <FileDown size={16} />
                Vie Reseptit
              </Button>

              {isInstallable && (
                <Button
                  onClick={() => {
                    onInstall?.();
                    onClose();
                  }}
                  w="full"
                  justifyContent="flex-start"
                  size="md"
                  colorPalette="gray"
                  variant="outline"
                  mt={4}
                >
                  <Download size={16} />
                  Asenna Sovellus
                </Button>
              )}

              <Box
                borderTop="1px"
                borderColor="gray.200"
                w="full"
                pt={4}
                mt={6}
              >
                <Button
                  variant="ghost"
                  onClick={handleSignOut}
                  w="full"
                  justifyContent="flex-start"
                  size="md"
                  colorPalette="red"
                >
                  <LogOut size={16} />
                  Kirjaudu Ulos
                </Button>
              </Box>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </DrawerRoot>
    </>
  );
}
