"""Copy a Reviseo activation code from the current Windows user's credential manager."""
import argparse
import ctypes
from ctypes import wintypes
import os
import subprocess
import sys


class Credential(ctypes.Structure):
    _fields_ = [
        ("Flags", wintypes.DWORD),
        ("Type", wintypes.DWORD),
        ("TargetName", wintypes.LPWSTR),
        ("Comment", wintypes.LPWSTR),
        ("LastWritten", wintypes.FILETIME),
        ("CredentialBlobSize", wintypes.DWORD),
        ("CredentialBlob", ctypes.c_void_p),
        ("Persist", wintypes.DWORD),
        ("AttributeCount", wintypes.DWORD),
        ("Attributes", ctypes.c_void_p),
        ("TargetAlias", wintypes.LPWSTR),
        ("UserName", wintypes.LPWSTR),
    ]


def main():
    parser = argparse.ArgumentParser(description="Copia un código de activación de Reviseo.")
    parser.add_argument("cuenta", choices=("joaquin", "pablo"))
    args = parser.parse_args()
    if os.name != "nt":
        sys.exit("Este comando requiere Windows.")
    target = f"Reviseo-Fase1-{args.cuenta.capitalize()}-Activacion"
    library = ctypes.WinDLL("Advapi32.dll", use_last_error=True)
    pointer = ctypes.POINTER(Credential)()
    library.CredReadW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD, ctypes.POINTER(ctypes.POINTER(Credential))]
    library.CredReadW.restype = wintypes.BOOL
    library.CredFree.argtypes = [ctypes.c_void_p]
    library.CredFree.restype = None
    if not library.CredReadW(target, 1, 0, ctypes.byref(pointer)):
        sys.exit("La credencial no está disponible en esta cuenta de Windows.")
    try:
        secret = ctypes.string_at(pointer.contents.CredentialBlob, pointer.contents.CredentialBlobSize).decode("utf-16-le")
    finally:
        library.CredFree(pointer)
    clip = os.path.join(os.environ["SystemRoot"], "System32", "clip.exe")
    subprocess.run([clip], input=secret.rstrip("\0").encode("ascii"), check=True)
    print("Código copiado al portapapeles.")


if __name__ == "__main__":
    main()
