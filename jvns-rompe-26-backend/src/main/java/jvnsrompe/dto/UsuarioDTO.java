package jvnsrompe.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data

public class UsuarioDTO {

    private Long idUsuario;
    private String nombreApellido;
    private Long numTelefono;
    private Integer edadUsuario;
    private Long dniUsuario;
    private String iglesiaUsuario;
    private String emailUsuario;
    private String provUsuario;
    private String localidadUsuario;
    private String restriccionAlimentaria;
    private String observaciones;
}
